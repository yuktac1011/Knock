package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "knock",
	Short: "Knock - Zero-Trust Access Control Proxy",
	Long: `Knock is a lightweight, context-aware, dynamically re-authenticating 
service mesh proxy that stops lateral movement in multi-cloud microservice environments.`,
	Run: func(cmd *cobra.Command, args []string) {
		// If no command is provided, just show help
		cmd.Help()
	},
}

func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
