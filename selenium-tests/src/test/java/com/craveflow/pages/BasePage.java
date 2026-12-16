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
        WebElement el = waitForClickable(locator);
        scrollIntoView(el);
        el.click();
        String current = el.getAttribute("value");
        if (current != null && !current.isEmpty()) {
            el.clear();
        }
        el.sendKeys(text);
        if (!text.equals(el.getAttribute("value"))) {
            String js = "var el = arguments[0], val = arguments[1]; " +
                        "var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype; " +
                        "var setter = Object.getOwnPropertyDescriptor(proto, 'value').set; " +
                        "var last = el.value; " +
                        "setter.call(el, val); " +
                        "if (el._valueTracker) { el._valueTracker.setValue(last + '__prev'); } " +
                        "el.dispatchEvent(new Event('input', { bubbles: true }));";
            ((JavascriptExecutor) driver).executeScript(js, el, text);
        }
    }
}
