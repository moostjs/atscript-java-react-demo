package com.example.teahouse.orders;

import dev.atscript.db.RequestException;
import dev.atscript.workflow.WorkflowTrigger;
import dev.atscript.workflow.spring.AtWorkflowController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The forms of a workflow are asked for and sent here, one after the other. */
@RestController
@RequestMapping("/api/workflows")
class WorkflowsController extends AtWorkflowController {
  WorkflowsController() {
    super("orders/new");
  }

  /** A link works once. It is still good for the admin after someone opened it who may not approve. */
  @Override
  protected void configure(WorkflowTrigger.Builder trigger) {
    trigger.restoreAfter(e -> e instanceof RequestException refused && refused.status() == 403, 20);
  }
}
