curl -H "Content-Type: application/json" \
           -X POST \
           -d "{
             \"embeds\": [{
               \"title\": \"${TITLE} - ${CI_PROJECT_NAME}\",
               \"description\": \"Pipeline #${CI_PIPELINE_ID} ${DESCRIPTION_SUFFIX}\",
               \"color\": ${COLOR},
               \"fields\": [
                 {\"name\": \"Project\", \"value\": \"${CI_PROJECT_NAME}\", \"inline\": true},
                 {\"name\": \"Branch\", \"value\": \"${CI_COMMIT_REF_NAME}\", \"inline\": true},
                 {\"name\": \"Commit\", \"value\": \"[${CI_COMMIT_SHORT_SHA}](${CI_PROJECT_URL}/-/commit/${CI_COMMIT_SHA})\", \"inline\": true},
                 {\"name\": \"Author\", \"value\": \"${CI_COMMIT_AUTHOR%% <*}\", \"inline\": true},
                 {\"name\": \"Pipeline\", \"value\": \"[View Pipeline](${CI_PIPELINE_URL})\", \"inline\": true}
               ],
               \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%S.000Z)\"
             }]
           }" \
           $DISCORD_WEBHOOK_LENDEN_URL

