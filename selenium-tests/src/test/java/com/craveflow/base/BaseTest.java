package com.craveflow.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.ITestResult;
import org.testng.annotations.*;

import java.io.File;
import java.io.IOException;
import java.lang.reflect.Method;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import java.util.HashMap;
import java.util.Map;

public class BaseTest {
    protected WebDriver driver;
    protected String baseUrl;
    protected static ExtentReports extent;
    protected ExtentTest testLog;

    @BeforeSuite(alwaysRun = true)
    public void setupReportAndVerifyApp() throws Exception {
        baseUrl = System.getProperty("app.url", "http://localhost:5173");
        ExtentSparkReporter spark = new ExtentSparkReporter("target/extent-report.html");
        spark.config().setDocumentTitle("CraveFlow Selenium E2E Report");
        spark.config().setReportName("Microservices Food Ordering Automated Tests");
        extent = new ExtentReports();
        extent.attachReporter(spark);

        waitForApplicationReady(baseUrl);
    }

    private void waitForApplicationReady(String urlStr) throws InterruptedException {
        for (int i = 0; i < 20; i++) {
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setConnectTimeout(2000);
                conn.setReadTimeout(2000);
                conn.setRequestMethod("GET");
                if (conn.getResponseCode() < 500) {
                    return;
                }
            } catch (IOException ignored) {
            }
            Thread.sleep(2000);
        }
    }

    @BeforeClass(alwaysRun = true)
    public void setupDriver() {
        baseUrl = System.getProperty("app.url", "http://localhost:5173");
        boolean headless = Boolean.parseBoolean(System.getProperty("headless", "true"));

        WebDriverManager.chromedriver().setup();
        ChromeOptions options = new ChromeOptions();
        if (headless) {
            options.addArguments("--headless=new");
        }
        Map<String, Object> prefs = new HashMap<>();
        prefs.put("credentials_enable_service", false);
        prefs.put("profile.password_manager_enabled", false);
        options.setExperimentalOption("prefs", prefs);
        options.addArguments("--incognito", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1440,900", "--disable-save-password-bubble");
        driver = new ChromeDriver(options);
    }

    @BeforeMethod(alwaysRun = true)
    public void startTestLog(Method method) {
        testLog = extent.createTest(method.getName());
    }

    @AfterMethod(alwaysRun = true)
    public void captureFailureScreenshot(ITestResult result) {
        if (result.getStatus() == ITestResult.FAILURE && driver != null) {
            try {
                File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
                Path destDir = Paths.get("screenshots");
                Files.createDirectories(destDir);
                Path dest = destDir.resolve(result.getName() + "_" + System.currentTimeMillis() + ".png");
                Files.copy(src.toPath(), dest, StandardCopyOption.REPLACE_EXISTING);
                testLog.fail(result.getThrowable()).addScreenCaptureFromPath(dest.toString());
            } catch (IOException e) {
                testLog.fail("Failed to capture screenshot: " + e.getMessage());
            }
        } else if (result.getStatus() == ITestResult.SUCCESS) {
            testLog.pass("Test passed");
        } else if (result.getStatus() == ITestResult.SKIP) {
            testLog.skip("Test skipped");
        }
    }

    @AfterClass(alwaysRun = true)
    public void teardownDriver() {
        if (driver != null) {
            driver.quit();
        }
    }

    @AfterSuite(alwaysRun = true)
    public void flushReport() {
        if (extent != null) {
            extent.flush();
        }
    }
}
