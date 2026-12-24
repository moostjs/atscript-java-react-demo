package com.example.teahouse.orders;

import com.example.teahouse.models.Order;
import com.example.teahouse.models.OrderLine;
import com.example.teahouse.models.Product;
import dev.atscript.db.Database;
import dev.atscript.db.Rows;
import dev.atscript.db.Take;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** What happens with orders: an ordinary Spring service, with {@link Rows} in place of a repository. */
@Service
class Orders {
  /** Someone wants so much of a product. */
  record Wanted(Product product, long quantity) {
    BigDecimal amount() {
      return product.price().multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
    }
  }

  private final Rows<Order> orders;
  private final Rows<Product> products;

  Orders(Database database) {
    this.orders = Rows.of(Order.TYPE, database);
    this.products = Rows.of(Product.TYPE, database);
  }

  static BigDecimal total(List<Wanted> wanted) {
    return wanted.stream().map(Wanted::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
  }

  /** Stores an order with its lines, and takes the products out of the stock. */
  @Transactional
  long place(long customerId, List<Wanted> wanted, String enteredBy, String approvedBy) {
    List<Map<String, Object>> lines = new ArrayList<>();
    for (Wanted one : wanted) {
      long id = one.product().id();
      // (found only if there still is enough: two orders cannot take the same tea)
      long taken =
          products
              .updateMany(
                  Map.of("id", id, "stock", Map.of("$gte", one.quantity())),
                  Map.of("stock", Map.of("$dec", one.quantity())))
              .matched();
      if (taken == 0) {
        throw new ResponseStatusException(HttpStatus.CONFLICT, "There is not enough " + one.product().name() + " any more");
      }
      lines.add(
          Map.of(
              "productId", id,
              "quantity", one.quantity(),
              "price", one.product().price(),
              "amount", one.amount()));
    }
    Map<String, Object> order = new HashMap<>();
    order.put("customerId", customerId);
    order.put("total", total(wanted));
    order.put("enteredBy", enteredBy);
    order.put("approvedBy", approvedBy);
    // the lines are stored with the order they are in
    order.put("lines", lines);
    return ((Number) orders.insert(order)).longValue();
  }

  void ship(long id) {
    leave(id, "shipped");
  }

  @Transactional
  void cancel(long id) {
    leave(id, "cancelled");
    Order order = orders.find(Map.of("id", id), Take.ALL.with("lines")).get(0);
    for (OrderLine line : order.lines()) {
      products.update(Map.of("id", line.productId(), "stock", Map.of("$inc", line.quantity())));
    }
  }

  /** Only an open order can become something else, also when two people press a button at once. */
  private void leave(long id, String status) {
    if (orders.updateMany(Map.of("id", id, "status", "open"), Map.of("status", status)).matched() == 0) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Order " + id + " is not open any more");
    }
  }
}
