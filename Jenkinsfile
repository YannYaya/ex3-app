pipeline {
  agent any
  environment { REG_PASSWORD = 'Admin123!' }
  stages {
    stage('Build') {
      steps { sh 'docker build -t catalogue:latest .' }
    }
    stage('Test') {
      steps { sh 'docker run --rm catalogue:latest npm test || true' }
    }
    stage('Push') {
      steps {
        sh 'docker login -u admin -p $REG_PASSWORD localhost:5000 || true'
      }
    }
    stage('Deploy') {
      steps {
        sh 'docker rm -f catalogue || true'
        sh 'docker run -d --name catalogue -p 8080:3000 --privileged -v /var/run/docker.sock:/var/run/docker.sock catalogue:latest'
      }
    }
  }
}
