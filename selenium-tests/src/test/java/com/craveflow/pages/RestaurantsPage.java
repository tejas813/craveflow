package com.craveflow.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class RestaurantsPage extends BasePage {
    private final By searchInput = By.name("restaurant-search");
    private final By searchBtn = By.xpath("//button[normalize-space()='Search']");

    public RestaurantsPage(WebDriver driver) {
        super(driver);
    }

    public void searchRestaurant(String query) {
        type(searchInput, query);
        click(searchBtn);
    }

    public void openRestaurantById(int id) {
        click(By.cssSelector("[data-testid='restaurant-card-" + id + "']"));
    }
}
