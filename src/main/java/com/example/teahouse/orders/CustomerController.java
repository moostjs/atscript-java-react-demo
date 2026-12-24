package com.example.teahouse.orders;

import com.example.teahouse.models.Customer;
import dev.atscript.db.Database;
import dev.atscript.db.TableAction.Level;
import dev.atscript.spring.AtClientAction;
import dev.atscript.spring.AtTableController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
@AtClientAction(value = "open", label = "Open", level = Level.ROW, navigate = "/customers/$1")
class CustomerController extends AtTableController<Customer> {
  CustomerController(Database database) {
    super(Customer.TYPE, database);
  }
}
