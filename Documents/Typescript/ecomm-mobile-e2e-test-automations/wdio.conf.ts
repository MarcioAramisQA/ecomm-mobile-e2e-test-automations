import '@wdio/allure-reporter';
import Video from 'wdio-video-reporter';
import { execSync } from 'child_process';
import * as dotenv from "dotenv";
import * as fs from "fs";
import allure from '@wdio/allure-reporter';
dotenv.config();


export const config: WebdriverIO.Config = {
    runner: 'local',

    specs: ['./test/specs/**/*.ts'],

    maxInstances: 1,

    capabilities: [{
           platformName: "Android",
           "appium:deviceName": "pixel_7",
           "appium:automationName": "UiAutomator2",
           "appium:noReset": true,
           "appium:appPackage": "com.aramis.ecomm",
           "appium:appActivity": "com.aramis.ecomm.MainActivity",
           "appium:uiautomator2ServerInstallTimeout": 60000,
           "appium:uiautomator2ServerLaunchTimeout": 60000,
           "appium:autoGrantPermissions": true,
           "appium:noIncrementalInstall": true
     } as any
    ],

    logLevel: 'info',

    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 240000
    },

    services: [
        ['appium', {
            command: 'appium',
            args: {
                address: '127.0.0.1',
                port: 4723,
                relaxedSecurity: true,
                allowCors: true
            }
        }]
    ],

    reporters: ['spec',
        [Video, {
        saveAllVideos: true,             
        videoSlowdownMultiplier: 3 }],       
        ['allure', {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: false,
        disableWebdriverScreenshotsReporting: false,}],
        ['ctrf-json', {
        outputDir: './ctrf',
        outputFileFormat: () => 'ctrf-report.json',
        minimal: false,
        testType: 'e2e',
        appName: 'MyApp',
        appVersion: '1.0.0'}],
    ], 

    before: async function () {
        console.log("\n⏳ Aguardando 10 segundos para o aplicativo carregar...\n");
        await driver.pause(10000);
    },

    
    afterTest: async function (test: any, _context: any, _result: any) {

        try {
            const videoDir = './wdio-videos';

            const files = fs.readdirSync(videoDir)
                .filter((f: string) => f.endsWith('.mp4'))
                .sort((a: string, b: string) =>
                    fs.statSync(`${videoDir}/${b}`).mtimeMs -
                    fs.statSync(`${videoDir}/${a}`).mtimeMs
                );

            if (files.length > 0) {
                const latestVideo = `${videoDir}/${files[0]}`;
                console.log(`🎥 Anexando vídeo ao Allure: ${latestVideo}`);

                const videoBuffer = fs.readFileSync(latestVideo);
                allure.addAttachment(`${test.title} - Video`, videoBuffer, 'video/mp4');
                console.warn("⚠️ Nenhum vídeo encontrado para anexar ao Allure.");
            }
        } catch (err) {
            console.warn("Erro ao anexar vídeo ao Allure:", err);
        }

        try {
            console.log('\n🔄 Limpando dados da aplicação (adb shell pm clear com.aramis.ecomm)...');
            execSync('adb shell pm clear com.aramis.ecomm', { stdio: 'inherit' });
        } catch (error) {
            console.error('Erro ao executar limpeza via ADB:', error);
        }
    },

    // onComplete: async function () {
    //     const { execSync } = await import("child_process");
    //     console.log("\n📊 Gerando relatório Allure...\n");
    //     execSync("allure generate ./allure-results --clean", { stdio: "inherit" });
    //     execSync("allure open ./allure-report", { stdio: "inherit" });
    //     console.log("\n📁 Relatório gerado em: ./allure-report\n");
    // },
};

