package com.example.teahouse.orders;

import com.example.teahouse.models.AppUser;
import com.example.teahouse.models.ApprovalForm;
import com.example.teahouse.models.ConfirmForm;
import com.example.teahouse.models.Customer;
import com.example.teahouse.models.CustomerForm;
import com.example.teahouse.models.LinesForm;
import com.example.teahouse.models.Product;
import dev.atscript.arbac.spring.CurrentAccess;
import dev.atscript.db.Database;
import dev.atscript.db.Rows;
import dev.atscript.workflow.Finish;
import dev.atscript.workflow.Flow;
import dev.atscript.workflow.FormInput;
import dev.atscript.workflow.Go;
import dev.atscript.workflow.Pause;
import dev.atscript.workflow.StepRun;
import dev.atscript.workflow.spring.AtFlow;
import dev.atscript.workflow.spring.AtStep;
import dev.atscript.workflow.spring.AtWorkflows;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;

/**
 * A new order, asked for in steps. A large one waits until an admin has opened the link in an email and
 * approved it, today or in three days. The forms are in src/main/atscript/new-order.as.
 */
@AtWorkflows("orders")
class NewOrder {
  static final BigDecimal LARGE = new BigDecimal("500");

  /** What is known so far. It is kept between the steps, also when the server is started again. */
  static class Draft {
    int step;
    long customerId;
    String customer;
    List<Line> lines = List.of();
    String summary;
    String total;
    boolean confirmed;
    boolean needsApproval;
    String enteredBy;
    boolean asked;
    String approvedBy;
  }

  record Line(long productId, long quantity) {}

  private final CurrentAccess<AppUser> access;
  private final Rows<Customer> customers;
  private final Rows<Product> products;
  private final Orders orders;
  private final String approver;

  NewOrder(
      CurrentAccess<AppUser> access,
      Database database,
      Orders orders,
      @Value("${teahouse.approver:ann@teahouse.example}") String approver) {
    this.access = access;
    this.customers = Rows.of(Customer.TYPE, database);
    this.products = Rows.of(Product.TYPE, database);
    this.orders = orders;
    this.approver = approver;
  }

  @AtFlow("new")
  Flow<Draft> flow() {
    return Flow.of(Draft.class)
        .step("customer")
        .loop(draft -> !draft.confirmed, again -> again.step("products").step("confirm"))
        .when(draft -> draft.needsApproval, large -> large.step("ask").step("approve"))
        .step("place");
  }

  @AtStep("customer")
  void customer(Draft draft, StepRun<Draft> run) {
    access.require("NewOrder", "start");
    draft.step = 1;
    CustomerForm form = run.input(CustomerForm.class);
    // only customers this user may see: others are unknown, whatever a request says
    Customer customer =
        access.rows(customers, access.require("Customer", "query"))
            .first(Map.of("id", form.customerId()))
            .orElseThrow(() -> run.ask(CustomerForm.class).error("customerId", "There is no such customer"));
    draft.customerId = customer.id();
    draft.customer = customer.name();
    draft.enteredBy = access.subject().attributes().get().username();
  }

  @AtStep("products")
  void products(Draft draft, StepRun<Draft> run) {
    draft.step = 2;
    LinesForm form = run.input(LinesForm.class);
    draft.lines = form.lines().stream().map(line -> new Line(line.productId(), line.quantity())).toList();

    // what the model cannot know is checked here, and shown at the field it is about
    Pause problems = null;
    List<Orders.Wanted> wanted = new ArrayList<>();
    for (int i = 0; i < draft.lines.size(); i++) {
      Line line = draft.lines.get(i);
      Product product = products.first(Map.of("id", line.productId(), "active", true)).orElse(null);
      String problem =
          product == null
              ? "Is not for sale"
              : product.stock() < line.quantity() ? "There are only " + product.stock() + " in stock" : null;
      if (problem != null) {
        String field = "lines." + i + (product == null ? ".productId" : ".quantity");
        problems = (problems == null ? run.ask(LinesForm.class) : problems).error(field, problem);
      } else {
        wanted.add(new Orders.Wanted(product, line.quantity()));
      }
    }
    if (problems != null) {
      throw problems;
    }
    BigDecimal total = Orders.total(wanted);
    draft.total = "€ " + total;
    draft.needsApproval = total.compareTo(LARGE) > 0;
    draft.summary =
        wanted.stream().map(one -> one.quantity() + " × " + one.product().name()).collect(Collectors.joining(", "))
            + ": € " + total
            + (draft.needsApproval ? ". An order over € " + LARGE + " has to be approved." : "");
  }

  @AtStep("confirm")
  void confirm(Draft draft, StepRun<Draft> run) {
    draft.step = 3;
    FormInput<ConfirmForm> form = run.read(ConfirmForm.class);
    // the button "Change the products" goes round the loop once more
    draft.confirmed = form.action() == null;
    // from here on the draft is in a table, and each request works once: no order is placed twice
    run.keepIn("states");
  }

  @AtStep(value = "ask", expiresIn = "3d")
  Pause ask(Draft draft) {
    if (draft.asked) {
      return null;
    }
    draft.asked = true;
    return Pause.email(approver, "approval", Map.of("customer", draft.customer, "enteredBy", draft.enteredBy, "summary", draft.summary));
  }

  @AtStep("approve")
  void approve(Draft draft, StepRun<Draft> run) {
    // the link alone is not enough
    access.require("Order", "approve");
    FormInput<ApprovalForm> form = run.read(ApprovalForm.class);
    if ("refuse".equals(form.action())) {
      run.finish(Finish.aborted("refused").message(Finish.Level.WARN, "The order was refused. Nothing is stored."));
      return;
    }
    draft.approvedBy = access.subject().attributes().get().username();
  }

  @AtStep("place")
  void place(Draft draft, StepRun<Draft> run) {
    if (draft.needsApproval && draft.approvedBy == null) {
      return;
    }
    List<Orders.Wanted> wanted =
        draft.lines.stream()
            .map(line -> new Orders.Wanted(products.first(Map.of("id", line.productId())).orElseThrow(), line.quantity()))
            .toList();
    long id = orders.place(draft.customerId, wanted, draft.enteredBy, draft.approvedBy);
    run.finish(
        Finish.with(Map.of("id", id))
            .message(Finish.Level.SUCCESS, "Order " + id + " for " + draft.customer + " is placed.")
            .go(Go.to("/orders/" + id)));
  }
}
