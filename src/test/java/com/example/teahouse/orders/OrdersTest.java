package com.example.teahouse.orders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.teahouse.models.Product;
import dev.atscript.db.Database;
import dev.atscript.db.Rows;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class OrdersTest {
  @Autowired Orders orders;
  @Autowired Database database;
  private Rows<Product> products;

  @BeforeEach
  void setUp() {
    products = Rows.of(Product.TYPE, database);
    products.updateMany(Map.of("id", Map.of("$in", List.of(1, 2))), Map.of("stock", 10));
  }

  private Product product(long id) {
    return products.first(Map.of("id", id)).orElseThrow();
  }

  @Test
  void anOrderTakesFromTheStockAndACancelledOneGivesItBack() {
    long id = orders.place(1, List.of(new Orders.Wanted(product(1), 4)), "sam", null);
    assertThat(product(1).stock()).isEqualTo(6);
    orders.cancel(id);
    assertThat(product(1).stock()).isEqualTo(10);
    assertThatThrownBy(() -> orders.ship(id)).hasMessageContaining("is not open any more");
  }

  @Test
  void anOrderIsStoredAsAWholeOrNotAtAll() {
    List<Orders.Wanted> tooMany = List.of(new Orders.Wanted(product(1), 4), new Orders.Wanted(product(2), 11));
    assertThatThrownBy(() -> orders.place(1, tooMany, "sam", null)).hasMessageContaining("There is not enough");
    assertThat(product(1).stock()).isEqualTo(10);
  }
}
