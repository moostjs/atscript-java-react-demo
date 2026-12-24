package com.example.teahouse.orders;

import com.example.teahouse.models.OrderRow;
import dev.atscript.db.ActionRow;
import dev.atscript.db.Database;
import dev.atscript.db.TableAction.Level;
import dev.atscript.spring.ActionId;
import dev.atscript.spring.AtAction;
import dev.atscript.spring.AtClientAction;
import dev.atscript.spring.AtReadOnlyTableController;
import dev.atscript.spring.AtRefusal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The orders, read through a view that has the customer's name beside them. Nobody changes a row by
 * hand: new ones come from the workflow {@link NewOrder}, and these buttons do the rest.
 */
@RestController
@RequestMapping("/api/orders")
@AtClientAction(value = "open", label = "Open", level = Level.ROW, navigate = "/orders/$1")
class OrderController extends AtReadOnlyTableController<OrderRow> {
  private final Orders orders;

  OrderController(Database database, Orders orders) {
    super(OrderRow.TYPE, database);
    this.orders = orders;
  }

  @PostMapping("/actions/ship")
  @AtAction(value = "ship", label = "Ship", intent = "positive", fields = "status", prompt = "Ship order $1?")
  void ship(@ActionId long id) {
    orders.ship(id);
  }

  @PostMapping("/actions/cancel")
  @AtAction(value = "cancel", label = "Cancel", intent = "negative", fields = "status", prompt = "Cancel order $1?")
  void cancel(@ActionId long id) {
    orders.cancel(id);
  }

  @AtRefusal({"ship", "cancel"})
  String notOpen(ActionRow order) {
    return "open".equals(order.string("status")) ? null : "Only open orders can be shipped or cancelled";
  }
}
