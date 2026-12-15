package com.craveflow.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class AdminPage extends BasePage {
    public AdminPage(WebDriver driver) {
        super(driver);
    }

    public boolean isOrderVisible(int orderId) {
        return waitForVisible(By.cssSelector("[data-testid='admin-order-" + orderId + "']")).isDisplayed();
    }

    public void startPreparingOrder(int orderId) {
        click(By.cssSelector("[data-testid='btn-prepare-" + orderId + "']"));
    }

    public void markReadyForPickup(int orderId) {
        click(By.cssSelector("[data-testid='btn-ready-" + orderId + "']"));
    }
}
