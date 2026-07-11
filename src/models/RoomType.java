package models;

public enum RoomType {
    SINGLE("Single Room", 1, 80.0),
    DOUBLE("Double Room", 2, 120.0),
    DELUXE("Deluxe Room", 2, 180.0),
    SUITE("Executive Suite", 4, 320.0);

    private final String displayName;
    private final int defaultCapacity;
    private final double defaultPrice;

    RoomType(String displayName, int defaultCapacity, double defaultPrice) {
        this.displayName = displayName;
        this.defaultCapacity = defaultCapacity;
        this.defaultPrice = defaultPrice;
    }

    public String getDisplayName() { return displayName; }
    public int getDefaultCapacity() { return defaultCapacity; }
    public double getDefaultPrice() { return defaultPrice; }
}
