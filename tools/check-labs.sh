#!/usr/bin/env bash
# Builds and tests every lab sprint and checks the contract described in labs/README.md:
#   starter:  *.Tests green, *.Spec red (it usually does not even compile)
#   solution: *.Tests green, *.Spec green
# Usage: tools/check-labs.sh [labs/01-cafe]   (default: every project)
set -uo pipefail
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
cd "$(dirname "$0")/.."
fail=0
for sprint in ${1:-labs/0*}/sprint-*; do
  for kind in starter solution; do
    for proj in "$sprint/$kind"/*.Tests "$sprint/$kind"/*.Spec; do
      [ -d "$proj" ] || continue
      if dotnet test "$proj" --nologo -v q > /tmp/labtest.log 2>&1; then ok=1; else ok=0; fi
      want=1; [[ $kind == starter && $proj == *.Spec ]] && want=0
      if [ $ok -eq $want ]; then echo "ok   $proj ($([ $ok -eq 1 ] && echo green || echo red, as expected))"
      else echo "FAIL $proj is $([ $ok -eq 1 ] && echo green || echo red)"; tail -20 /tmp/labtest.log; fail=1; fi
    done
  done
done
exit $fail
