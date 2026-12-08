pipeline {
    agent { label 'equine-production' }

    options {
        skipDefaultCheckout()
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '30'))
    }

    parameters {
        choice(name: 'ACTION', choices: ['build', 'deploy', 'rollback'],
            description: 'build 仅构建检查，deploy 构建并上线，rollback 切回上一个成功发布的版本')
    }

    stages {
        stage('Checkout') {
            steps {
                script {
                    def revision = checkout scm
                    def productionBranches = [
                        'wiseequine-main', 'origin/wiseequine-main',
                        'refs/heads/wiseequine-main', 'refs/remotes/origin/wiseequine-main'
                    ]
                    if (params.ACTION != 'build' && !productionBranches.contains(revision.GIT_BRANCH)) {
                        error('生产发布和回退仅允许 wiseequine-main 分支')
                    }

                    def releaseTag = sh(
                        script: 'printf "%s-%s" "$(git rev-parse HEAD)" "$(cat /proc/sys/kernel/random/uuid)"',
                        returnStdout: true
                    ).trim()
                    env.EQUINE_WEB_IMAGE = "grassland-equine/web:${releaseTag}"
                    env.EQUINE_API_IMAGE = "grassland-equine/api:${releaseTag}"
                }
            }
        }

        stage('Build and verify') {
            when { expression { params.ACTION != 'rollback' } }
            steps {
                sh '''
                    docker build --file grassland-equine/deploy/Dockerfile.web \
                        --tag "$EQUINE_WEB_IMAGE" \
                        --build-arg VITE_SENTRY_DSN \
                        --build-arg VITE_BREEDING_SITE_URL \
                        --build-arg VITE_RANCH_SITE_URL \
                        --build-arg VITE_TRADE_SITE_URL \
                        --build-arg VITE_RACING_SITE_URL \
                        grassland-equine
                    docker build --file grassland-equine/deploy/Dockerfile.api \
                        --tag "$EQUINE_API_IMAGE" grassland-equine
                '''
            }
        }

        stage('Deploy') {
            when { expression { params.ACTION == 'deploy' } }
            steps {
                sh '''
                    bash grassland-equine/deploy/release.sh deploy \
                        grassland-equine/deploy/compose.yaml "$EQUINE_WEB_IMAGE" "$EQUINE_API_IMAGE"
                '''
            }
        }

        stage('Rollback') {
            when { expression { params.ACTION == 'rollback' } }
            steps {
                sh 'bash grassland-equine/deploy/release.sh rollback'
            }
        }
    }

    post {
        cleanup {
            script {
                if (params.ACTION == 'build' && env.EQUINE_WEB_IMAGE && env.EQUINE_API_IMAGE) {
                    sh 'docker image rm "$EQUINE_WEB_IMAGE" "$EQUINE_API_IMAGE" || true'
                }
            }
        }
    }
}
