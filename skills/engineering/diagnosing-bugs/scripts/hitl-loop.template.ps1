#!/usr/bin/env pwsh
# Human-in-the-loop reproduction loop (PowerShell edition).
# Copy this file, edit the steps below, and run it: pwsh ./hitl-loop.ps1
# The agent runs the script; the user follows prompts in their terminal.
#
# Two helpers:
#   Step "<instruction>"            -> show instruction, wait for Enter
#   Capture VAR "<question>"        -> show question, read response, return it
#
# At the end, captured values are printed as KEY=VALUE for the agent to parse.
#
# Capture prints its value back to the terminal, where the agent reads it,
# so capture observations, and leave signing in to the user as a Step.

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Step([string]$Instruction) {
  Write-Host ""
  Write-Host ">>> $Instruction"
  Read-Host "    [Enter when done]" | Out-Null
}

function Capture([string]$Question) {
  Write-Host ""
  Write-Host ">>> $Question"
  return (Read-Host "    >")
}

# --- edit below ---------------------------------------------------------

Step "Open the app at http://localhost:3000 and sign in."

$errored = Capture "Click the 'Export' button. Did it throw an error? (y/n)"

$errorMsg = Capture "Paste the error message (or 'none'):"

# --- edit above ---------------------------------------------------------

Write-Host ""
Write-Host "--- Captured ---"
Write-Host "ERRORED=$errored"
Write-Host "ERROR_MSG=$errorMsg"