package com.example.teahouse.catalog;

import com.example.teahouse.models.Product;
import com.example.teahouse.models.RestockForm;
import dev.atscript.db.ActionRow;
import dev.atscript.db.Database;
import dev.atscript.db.Rows;
import dev.atscript.db.TableAction.Level;
import dev.atscript.spring.ActionId;
import dev.atscript.spring.ActionInput;
import dev.atscript.spring.AtAction;
import dev.atscript.spring.AtClientAction;
import dev.atscript.spring.AtRefusal;
import dev.atscript.spring.AtTableController;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves the products: reading, filtering, sorting, searching, adding, changing and removing them come
 * with {@link AtTableController}. What a user may do of all that is in {@code accounts/Roles}.
 */
@RestController
@RequestMapping("/api/products")
@AtClientAction(value = "open", label = "Open", level = Level.ROW, navigate = "/products/$1")
class ProductController extends AtTableController<Product> {
  private final Rows<Product> products;

  ProductController(Database database) {
    super(Product.TYPE, database);
    this.products = Rows.of(Product.TYPE, database);
  }

  /** A button of the table, with a form of its own. The form has been checked when this runs. */
  @PostMapping("/actions/restock")
  @AtAction(value = "restock", label = "Restock")
  void restock(@ActionId long id, @ActionInput RestockForm form) {
    products.update(Map.of("id", id, "stock", Map.of("$inc", form.quantity())));
  }

  /** A button for several rows at once. */
  @PostMapping("/actions/withdraw")
  @AtAction(
      value = "withdraw",
      label = "Stop selling",
      fields = "active",
      prompt = {"Stop selling product $1?", "Stop selling $N products?"})
  void withdraw(@ActionId List<Long> ids) {
    products.updateMany(Map.of("id", Map.of("$in", ids)), Map.of("active", false));
  }

  /** Why a row cannot have it now: the button of that row is off, and shows the reason. */
  @AtRefusal("withdraw")
  String withdrawn(ActionRow product) {
    return product.bool("active") ? null : "Is not for sale any more";
  }
}
