pipeline {
  agent any
  environment { IMAGE = "catalogue:${BUILD_NUMBER}" }
  options { timeout(time: 15, unit: 'MINUTES'); disableConcurrentBuilds() }
  stages {
    stage('Tests') {
      steps { sh 'docker run --rm --volumes-from jenkins -w "$WORKSPACE" node:24-alpine sh -c "npm ci && npm test"' }
    }
    stage('Secrets') {
      steps { sh 'docker run --rm --volumes-from jenkins -w "$WORKSPACE" ghcr.io/gitleaks/gitleaks:v8.28.0 git . --redact' }
    }
    stage('SAST') {
      steps { sh 'docker run --rm --volumes-from jenkins -e SEMGREP_SRC_DIRECTORY="$WORKSPACE" -w "$WORKSPACE" semgrep/semgrep semgrep scan --config p/default --error' }
    }
    stage('Dependances') {
      steps { sh 'docker run --rm --volumes-from jenkins -w "$WORKSPACE" aquasec/trivy:0.69.3 fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .' }
    }
    stage('Image') {
      steps {
        sh 'docker build -t $IMAGE .'
        sh 'docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:0.69.3 image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 $IMAGE'
      }
    }
    stage('Deploiement') {
      steps {
        sh 'docker stack deploy --resolve-image never -c stack.yml app'
        sh 'curl --retry 20 --retry-delay 3 --retry-all-errors -fsS http://host.docker.internal:8080/health'
      }
    }
  }
  post { failure { echo 'Echec : la version precedente reste en service.' } }
}
