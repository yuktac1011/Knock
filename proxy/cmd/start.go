package cmd

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"sync"
	"time"

	"github.com/spf13/cobra"
)

var (
	port         string
	upstream     string
	controlPlane string
)

// DecisionCache holds short-TTL local policy decisions
type DecisionCache struct {
	mu    sync.RWMutex
	store map[string]CacheEntry
	ttl   time.Duration
}

type CacheEntry struct {
	Allow     bool
	Reason    string
	ExpiresAt time.Time
}

type IngestPayload struct {
	SourceServiceID  string `json:"source_service_id"`
	DestServiceID    string `json:"dest_service_id"`
	GeoOrigin        string `json:"geo_origin"`
	PayloadSizeBytes int    `json:"payload_size_bytes"`
	HourOfDay        int    `json:"hour_of_day"`
	CallFrequency    int    `json:"call_frequency"`
}

type IngestResponse struct {
	Decision string  `json:"decision"`
	Reason   string  `json:"reason"`
	Latency  float64 `json:"latency_ms"`
}

var cache = DecisionCache{
	store: make(map[string]CacheEntry),
	ttl:   5 * time.Second,
}

var startCmd = &cobra.Command{
	Use:   "start",
	Short: "Start the Knock sidecar proxy",
	Run: func(cmd *cobra.Command, args []string) {
		startProxy(port, upstream, controlPlane)
	},
}

func init() {
	rootCmd.AddCommand(startCmd)
	startCmd.Flags().StringVarP(&port, "port", "p", "9090", "Port to bind the proxy to")
	startCmd.Flags().StringVarP(&upstream, "upstream", "u", "http://localhost:8080", "Target upstream service URL")
	startCmd.Flags().StringVarP(&controlPlane, "control-plane", "c", "http://localhost:8000/v1", "Knock control plane API URL")
}

func startProxy(port, targetUpstream, cpURL string) {
	targetURL, err := url.Parse(targetUpstream)
	if err != nil {
		log.Fatalf("Invalid upstream target URL: %v", err)
	}

	reverseProxy := httputil.NewSingleHostReverseProxy(targetURL)

	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		srcID := r.Header.Get("X-Knock-Source-ID")
		destID := r.Header.Get("X-Knock-Dest-ID")

		if srcID == "" || destID == "" {
			w.Header().Set("X-Knock-Reason", "Blocked: Missing X-Knock service identity headers")
			http.Error(w, `{"error":"missing_identity_headers"}`, http.StatusForbidden)
			return
		}

		cacheKey := fmt.Sprintf("%s:%s", srcID, destID)
		if entry, hit := cache.Get(cacheKey); hit {
			if !entry.Allow {
				w.Header().Set("X-Knock-Reason", entry.Reason)
				w.Header().Set("X-Knock-Cache", "HIT")
				http.Error(w, fmt.Sprintf(`{"error":"blocked","reason":"%s"}`, entry.Reason), http.StatusForbidden)
				return
			}
			w.Header().Set("X-Knock-Cache", "HIT")
			reverseProxy.ServeHTTP(w, r)
			return
		}

		payload := IngestPayload{
			SourceServiceID:  srcID,
			DestServiceID:    destID,
			GeoOrigin:        "US",
			PayloadSizeBytes: int(r.ContentLength),
			HourOfDay:        time.Now().Hour(),
			CallFrequency:    10,
		}

		resp, err := callControlPlane(cpURL, payload)
		elapsed := time.Since(start).Milliseconds()

		if err != nil || (resp != nil && resp.Decision == "block") {
			reason := "Blocked by Knock policy engine"
			if resp != nil {
				reason = resp.Reason
			}
			cache.Set(cacheKey, false, reason)
			w.Header().Set("X-Knock-Reason", reason)
			w.Header().Set("X-Knock-Latency-MS", fmt.Sprintf("%d", elapsed))
			http.Error(w, fmt.Sprintf(`{"error":"blocked","reason":"%s"}`, reason), http.StatusForbidden)
			return
		}

		cache.Set(cacheKey, true, resp.Reason)
		w.Header().Set("X-Knock-Latency-MS", fmt.Sprintf("%d", elapsed))
		reverseProxy.ServeHTTP(w, r)
	})

	log.Printf("🛡️ Knock Go Proxy Sidecar listening on :%s -> Upstream: %s", port, targetUpstream)
	if err := http.ListenAndServe(":"+port, nil); err != nil {
		log.Fatalf("Proxy failed: %v", err)
	}
}

func (c *DecisionCache) Get(key string) (CacheEntry, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	entry, found := c.store[key]
	if !found || time.Now().After(entry.ExpiresAt) {
		return CacheEntry{}, false
	}
	return entry, true
}

func (c *DecisionCache) Set(key string, allow bool, reason string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.store[key] = CacheEntry{
		Allow:     allow,
		Reason:    reason,
		ExpiresAt: time.Now().Add(c.ttl),
	}
}

func callControlPlane(cpURL string, payload IngestPayload) (*IngestResponse, error) {
	body, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", cpURL+"/events/ingest", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 3 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var result IngestResponse
	json.NewDecoder(resp.Body).Decode(&result)
	return &result, nil
}

func getEnv(key, fallback string) string {
	if val, ok := os.LookupEnv(key); ok {
		return val
	}
	return fallback
}
