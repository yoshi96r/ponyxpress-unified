#!/usr/bin/env node

/**
 * 🚀 Pony-Xpress Logistics - Build Status Monitor
 * Real-time monitoring of EAS builds with notifications
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    checkInterval: 30000, // 30 seconds
    maxWaitTime: 3600000, // 1 hour
    projectName: 'pony-xpress-logistics',
    outputFile: './build-status.json'
};

// ANSI color codes
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

class BuildMonitor {
    constructor() {
        this.startTime = Date.now();
        this.builds = {
            android: { id: null, status: 'unknown', url: null },
            ios: { id: null, status: 'unknown', url: null }
        };
        this.isRunning = false;
    }

    log(message, color = 'reset') {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`${colors[color]}[${timestamp}] ${message}${colors.reset}`);
    }

    async getBuildStatus() {
        try {
            // Get Android builds
            const androidCmd = 'eas build:list --platform android --limit 1 --json';
            const androidResult = execSync(androidCmd, { encoding: 'utf8' });
            const androidBuilds = JSON.parse(androidResult);
            
            if (androidBuilds.length > 0) {
                const build = androidBuilds[0];
                this.builds.android = {
                    id: build.id,
                    status: build.status,
                    url: build.artifacts?.buildUrl || null,
                    platform: 'android',
                    createdAt: build.createdAt,
                    completedAt: build.completedAt
                };
            }

            // Get iOS builds
            const iosCmd = 'eas build:list --platform ios --limit 1 --json';
            const iosResult = execSync(iosCmd, { encoding: 'utf8' });
            const iosBuilds = JSON.parse(iosResult);
            
            if (iosBuilds.length > 0) {
                const build = iosBuilds[0];
                this.builds.ios = {
                    id: build.id,
                    status: build.status,
                    url: build.artifacts?.buildUrl || null,
                    platform: 'ios',
                    createdAt: build.createdAt,
                    completedAt: build.completedAt
                };
            }

            return this.builds;
        } catch (error) {
            this.log(`Error fetching build status: ${error.message}`, 'red');
            return null;
        }
    }

    getStatusColor(status) {
        switch (status) {
            case 'finished': return 'green';
            case 'in-progress': return 'yellow';
            case 'pending': return 'cyan';
            case 'errored': return 'red';
            case 'canceled': return 'magenta';
            default: return 'reset';
        }
    }

    displayStatus() {
        console.clear();
        
        // Header
        this.log('🚚 PONY-XPRESS LOGISTICS - BUILD MONITOR', 'blue');
        this.log('=' .repeat(50), 'blue');
        console.log();

        // Runtime info
        const runtime = Math.floor((Date.now() - this.startTime) / 1000);
        this.log(`⏱️  Runtime: ${runtime}s | Checking every ${CONFIG.checkInterval/1000}s`, 'cyan');
        console.log();

        // Android status
        const android = this.builds.android;
        this.log(`🤖 ANDROID BUILD`, 'blue');
        this.log(`   ID: ${android.id || 'Unknown'}`, 'reset');
        this.log(`   Status: ${android.status.toUpperCase()}`, this.getStatusColor(android.status));
        this.log(`   Download: ${android.url ? '✅ Ready' : '⏳ Pending'}`, android.url ? 'green' : 'yellow');
        console.log();

        // iOS status
        const ios = this.builds.ios;
        this.log(`🍏 iOS BUILD`, 'blue');
        this.log(`   ID: ${ios.id || 'Unknown'}`, 'reset');
        this.log(`   Status: ${ios.status.toUpperCase()}`, this.getStatusColor(ios.status));
        this.log(`   Download: ${ios.url ? '✅ Ready' : '⏳ Pending'}`, ios.url ? 'green' : 'yellow');
        console.log();

        // Overall progress
        const androidDone = android.status === 'finished';
        const iosDone = ios.status === 'finished';
        const bothDone = androidDone && iosDone;
        
        if (bothDone) {
            this.log('🎉 ALL BUILDS COMPLETED SUCCESSFULLY!', 'green');
            this.log('📱 Ready for distribution', 'green');
        } else if (android.status === 'errored' || ios.status === 'errored') {
            this.log('❌ BUILD ERRORS DETECTED', 'red');
            this.log('🔍 Check EAS dashboard for details', 'red');
        } else {
            const progress = (androidDone ? 50 : 0) + (iosDone ? 50 : 0);
            this.log(`📊 Overall Progress: ${progress}%`, 'yellow');
        }

        console.log();
        this.log('Press Ctrl+C to exit', 'cyan');
    }

    saveStatus() {
        const status = {
            timestamp: new Date().toISOString(),
            runtime: Date.now() - this.startTime,
            builds: this.builds,
            summary: {
                androidReady: this.builds.android.status === 'finished',
                iosReady: this.builds.ios.status === 'finished',
                allComplete: this.builds.android.status === 'finished' && this.builds.ios.status === 'finished',
                hasErrors: this.builds.android.status === 'errored' || this.builds.ios.status === 'errored'
            }
        };

        fs.writeFileSync(CONFIG.outputFile, JSON.stringify(status, null, 2));
    }

    async downloadArtifacts() {
        const downloads = [];

        // Download Android APK
        if (this.builds.android.url && this.builds.android.status === 'finished') {
            const androidFile = `${CONFIG.projectName}-android-v7.apk`;
            try {
                execSync(`curl -L -o "${androidFile}" "${this.builds.android.url}"`);
                this.log(`📱 Downloaded: ${androidFile}`, 'green');
                downloads.push({ platform: 'android', file: androidFile });
            } catch (error) {
                this.log(`❌ Failed to download Android APK: ${error.message}`, 'red');
            }
        }

        // Download iOS IPA
        if (this.builds.ios.url && this.builds.ios.status === 'finished') {
            const iosFile = `${CONFIG.projectName}-ios-v9.ipa`;
            try {
                execSync(`curl -L -o "${iosFile}" "${this.builds.ios.url}"`);
                this.log(`📱 Downloaded: ${iosFile}`, 'green');
                downloads.push({ platform: 'ios', file: iosFile });
            } catch (error) {
                this.log(`❌ Failed to download iOS IPA: ${error.message}`, 'red');
            }
        }

        return downloads;
    }

    async sendNotification(message) {
        // Simple desktop notification (works on macOS/Linux)
        try {
            if (process.platform === 'darwin') {
                execSync(`osascript -e 'display notification "${message}" with title "Pony-Xpress Build"'`);
            } else if (process.platform === 'linux') {
                execSync(`notify-send "Pony-Xpress Build" "${message}"`);
            }
        } catch (error) {
            // Notification failed, but continue
        }
    }

    async start() {
        this.isRunning = true;
        this.log('🚀 Starting build monitor...', 'blue');
        
        let lastAndroidStatus = null;
        let lastIosStatus = null;

        while (this.isRunning) {
            const builds = await this.getBuildStatus();
            
            if (builds) {
                // Check for status changes
                if (lastAndroidStatus !== builds.android.status) {
                    if (builds.android.status === 'finished') {
                        await this.sendNotification('Android build completed!');
                    } else if (builds.android.status === 'errored') {
                        await this.sendNotification('Android build failed!');
                    }
                    lastAndroidStatus = builds.android.status;
                }

                if (lastIosStatus !== builds.ios.status) {
                    if (builds.ios.status === 'finished') {
                        await this.sendNotification('iOS build completed!');
                    } else if (builds.ios.status === 'errored') {
                        await this.sendNotification('iOS build failed!');
                    }
                    lastIosStatus = builds.ios.status;
                }

                this.displayStatus();
                this.saveStatus();

                // Check if all builds are complete
                if (builds.android.status === 'finished' && builds.ios.status === 'finished') {
                    this.log('🎉 All builds completed! Downloading artifacts...', 'green');
                    const downloads = await this.downloadArtifacts();
                    
                    if (downloads.length === 2) {
                        await this.sendNotification('All builds completed and downloaded!');
                        this.log('✅ Distribution ready! Run deploy.sh to complete setup.', 'green');
                    }
                    
                    break;
                }

                // Check for errors
                if (builds.android.status === 'errored' || builds.ios.status === 'errored') {
                    this.log('❌ Build errors detected. Stopping monitor.', 'red');
                    await this.sendNotification('Build errors detected!');
                    break;
                }

                // Check timeout
                if (Date.now() - this.startTime > CONFIG.maxWaitTime) {
                    this.log('⏰ Maximum wait time exceeded. Stopping monitor.', 'yellow');
                    break;
                }
            }

            // Wait before next check
            await new Promise(resolve => setTimeout(resolve, CONFIG.checkInterval));
        }

        this.log('🏁 Build monitor stopped.', 'blue');
    }

    stop() {
        this.isRunning = false;
    }
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
    console.log('\n👋 Stopping build monitor...');
    process.exit(0);
});

// Start monitoring
const monitor = new BuildMonitor();
monitor.start().catch(error => {
    console.error('❌ Monitor error:', error);
    process.exit(1);
});
