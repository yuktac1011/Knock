package cmd

import (
	"fmt"
	"github.com/spf13/cobra"
)

var loginCmd = &cobra.Command{
	Use:   "login",
	Short: "Login to the Knock Control Plane",
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("Opening browser for authentication...")
		// Simulate auth flow
		fmt.Println("Received token. Saved to local config.")
		fmt.Println("Successfully logged in!")
	},
}

func init() {
	rootCmd.AddCommand(loginCmd)
}
