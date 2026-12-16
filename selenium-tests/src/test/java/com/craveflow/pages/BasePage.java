package com.craveflow.pages;

import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

public class BasePage {
    protected final WebDriver driver;
    protected final WebDriverWait wait;

    public BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    protected WebElement waitForVisible(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    protected WebElement waitForClickable(By locator) {
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }

    protected void scrollIntoView(WebElement el) {
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block: 'center'});", el);
    }

    protected void click(By locator) {
        WebElement el = waitForClickable(locator);
        scrollIntoView(el);
        el.click();
    }

    protected void type(By locator, String text) {
        for (int attempt = 0; attempt < 3; attempt++) {
            WebElement el = waitForClickable(locator);
            scrollIntoView(el);
            el.click();
            el.sendKeys(Keys.chord(Keys.CONTROL, "a"), Keys.BACK_SPACE);
            el.sendKeys(text);
            if (text.equals(el.getAttribute("value"))) {
                return;
            }
            try {
                Thread.sleep(250);
            } catch (InterruptedException ignored) {
                Thread.currentThread().interrupt();
            }
        }
    }
}
