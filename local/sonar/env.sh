# Which Sonar to use: yours, if SONAR_HOST_URL and SONAR_TOKEN are set, or the one of "kit up sonar".
if [ -z "${SONAR_HOST_URL:-}" ] || [ -z "${SONAR_TOKEN:-}" ]; then
  SONAR_HOST_URL=http://localhost:9000
  file=/workspace/.state/local/sonar-token
  if ! curl -sf -u "$(cat "$file" 2>/dev/null):" "$SONAR_HOST_URL/api/authentication/validate" | grep -q '"valid":true'; then
    # A new local server has the user admin with the password admin, and only this machine reaches it.
    curl -sf -u admin:admin -X POST "$SONAR_HOST_URL/api/user_tokens/generate" -d "name=kit-$(date +%s)" |
      sed 's/.*"token":"\([^"]*\)".*/\1/' >"$file"
    [ -s "$file" ] || { echo "No Sonar answers on $SONAR_HOST_URL. Run: kit up sonar"; exit 1; }
  fi
  SONAR_TOKEN=$(cat "$file")
fi
export SONAR_HOST_URL SONAR_TOKEN
