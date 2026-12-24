package com.example.teahouse;

import com.example.teahouse.models.AppUser;
import com.example.teahouse.models.Category;
import com.example.teahouse.models.Customer;
import com.example.teahouse.models.Order;
import com.example.teahouse.models.Product;
import dev.atscript.auth.SecondFactor;
import dev.atscript.auth.User;
import dev.atscript.auth.Users;
import dev.atscript.db.Database;
import dev.atscript.db.Rows;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.stereotype.Component;

/** Fills an empty database, so that there is something to look at: before the server answers its first request. */
@Component
class DemoData implements SmartInitializingSingleton {
  static final String PASSWORD = "teahouse demo";

  private static final Object[][] PRODUCTS = {
    {"Green", "GR", "Sencha", "Japan", "6.50"}, {"Green", "GR", "Gyokuro", "Japan", "18.00"},
    {"Green", "GR", "Longjing", "China", "12.80"}, {"Green", "GR", "Gunpowder", "China", "4.20"},
    {"Green", "GR", "Jasmine Pearls", "China", "14.50"}, {"Black", "BL", "Assam Second Flush", "India", "5.90"},
    {"Black", "BL", "Darjeeling First Flush", "India", "13.40"}, {"Black", "BL", "Ceylon Uva", "Sri Lanka", "5.20"},
    {"Black", "BL", "Keemun", "China", "8.70"}, {"Black", "BL", "Lapsang Souchong", "China", "7.90"},
    {"Black", "BL", "Kenya Milima", "Kenya", "4.60"}, {"Oolong", "OO", "Tieguanyin", "China", "11.30"},
    {"Oolong", "OO", "Dong Ding", "Taiwan", "15.60"}, {"Oolong", "OO", "Oriental Beauty", "Taiwan", "21.50"},
    {"White", "WH", "Silver Needle", "China", "19.80"}, {"White", "WH", "Pai Mu Tan", "China", "9.40"},
    {"Herbal", "HE", "Rooibos", "South Africa", "3.80"}, {"Herbal", "HE", "Peppermint", "Morocco", "3.20"},
    {"Herbal", "HE", "Chamomile", "Egypt", "3.60"}, {"Herbal", "HE", "Hibiscus", "Sudan", "2.90"},
  };

  private static final String[][] CUSTOMERS = {
    {"Harbour Café", "north", "Quay 12", "Hamburg", "Germany"}, {"The Copper Kettle", "north", "Mill Lane 3", "York", "United Kingdom"},
    {"Café Nordlys", "north", "Storgata 41", "Tromsø", "Norway"}, {"Lakeside Hotel", "north", "Strandvägen 8", "Stockholm", "Sweden"},
    {"Museum Shop", "north", "Museumplein 1", "Amsterdam", "Netherlands"}, {"Casa do Chá", "south", "Rua Augusta 90", "Lisbon", "Portugal"},
    {"Tetería Azahar", "south", "Calle Sierpes 22", "Seville", "Spain"}, {"Bottega Verde", "south", "Via Roma 5", "Bologna", "Italy"},
    {"Salon Mistral", "south", "Rue Paradis 17", "Marseille", "France"}, {"Olive & Leaf", "south", "Ermou 30", "Athens", "Greece"},
  };

  private final Users<AppUser> users;
  private final Rows<Category> categories;
  private final Rows<Product> products;
  private final Rows<Customer> customers;
  private final Rows<Order> orders;

  DemoData(Users<AppUser> users, Database database) {
    this.users = users;
    this.categories = Rows.of(Category.TYPE, database);
    this.products = Rows.of(Product.TYPE, database);
    this.customers = Rows.of(Customer.TYPE, database);
    this.orders = Rows.of(Order.TYPE, database);
  }

  @Override
  public void afterSingletonsInstantiated() {
    if (users.findByHandle("ann").isPresent()) {
      return;
    }
    user("ann", "admin", null);
    user("sam", "sales", "north");
    user("wim", "warehouse", null);

    Map<Object, Object> categoryIds = new HashMap<>();
    // (the same data each time)
    Random random = new Random(7);
    for (int i = 0; i < PRODUCTS.length; i++) {
      Object[] one = PRODUCTS[i];
      Object category =
          categoryIds.computeIfAbsent(one[0], name -> categories.insert(Map.of("name", name)));
      BigDecimal price = new BigDecimal((String) one[4]);
      products.insert(
          Map.of(
              "name", one[2],
              "code", one[1] + "-%03d".formatted(i + 1),
              "categoryId", category,
              "origin", one[3],
              "price", price,
              "cost", price.multiply(new BigDecimal("0.55")).setScale(2, RoundingMode.HALF_UP),
              "stock", 20 + random.nextInt(180)));
    }
    for (String[] one : CUSTOMERS) {
      customers.insert(
          Map.of(
              "name", one[0],
              "email", "order@" + one[0].toLowerCase().replaceAll("[^a-z]", "") + ".example",
              "region", one[1],
              "address", Map.of("street", one[2], "city", one[3], "country", one[4])));
    }

    List<Product> all = products.find(Map.of());
    List<Customer> everyone = customers.find(Map.of());
    long now = System.currentTimeMillis();
    for (int i = 0; i < 60; i++) {
      List<Map<String, Object>> lines = new ArrayList<>();
      BigDecimal total = BigDecimal.ZERO;
      for (int n = 1 + random.nextInt(3); n > 0; n--) {
        Product product = all.get(random.nextInt(all.size()));
        long quantity = 1 + random.nextInt(12);
        BigDecimal amount = product.price().multiply(BigDecimal.valueOf(quantity));
        lines.add(Map.of("productId", product.id(), "quantity", quantity, "price", product.price(), "amount", amount));
        total = total.add(amount);
      }
      Customer customer = everyone.get(random.nextInt(everyone.size()));
      orders.insert(
          Map.of(
              "customerId", customer.id(),
              "status", i < 48 ? (i % 9 == 0 ? "cancelled" : "shipped") : "open",
              "total", total,
              "enteredBy", customer.region() == Customer.Region.NORTH ? "sam" : "ann",
              "createdAt", now - Duration.ofHours(36L * (60 - i)).toMillis(),
              "lines", lines));
    }
  }

  private void user(String name, String role, String region) {
    Map<String, Object> fields = new HashMap<>(Map.of("email", name + "@teahouse.example", "roles", List.of(role)));
    fields.put("region", region);
    User<AppUser> user = users.create(name, PASSWORD, fields);
    users.activate(user.id());
    if (role.equals("admin")) {
      // (SignIn.java wants a code of admins: it comes to this address, which is the outbox here)
      users.addFactor(user.id(), new SecondFactor(SecondFactor.EMAIL, true, name + "@teahouse.example"));
    }
  }
}
