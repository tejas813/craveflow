package com.craveflow.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class RestaurantDetailPage extends BasePage {
    private final By cartLink = By.cssSelector("[data-testid='nav-cart-link']");
    private final By cartBadge = By.cssSelector("[data-testid='cart-badge']");

    public RestaurantDetailPage(WebDriver driver) {
        super(driver);
    }

    public void addFoodItemToCart(int foodItemId) {
        click(By.cssSelector("[data-testid='add-to-cart-" + foodItemId + "']"));
    }

    public String getCartBadgeCount() {
        return waitForVisible(cartBadge).getText();
    }

    public void goToCart() {
        click(cartLink);
    }
}
