package com.example.teahouse.orders;

import com.example.teahouse.models.OrderLineRow;
import dev.atscript.db.Database;
import dev.atscript.spring.AtReadOnlyTableController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * What is in the orders. The page of an order asks for its lines, the dashboard for totals:
 * {@code /api/order-lines/query?$groupBy=category&$select=category,sum(amount):total}.
 */
@RestController
@RequestMapping("/api/order-lines")
class OrderLineController extends AtReadOnlyTableController<OrderLineRow> {
  OrderLineController(Database database) {
    super(OrderLineRow.TYPE, database);
  }
}
