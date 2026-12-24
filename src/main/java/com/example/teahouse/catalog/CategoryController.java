package com.example.teahouse.catalog;

import com.example.teahouse.models.Category;
import dev.atscript.db.Database;
import dev.atscript.spring.AtTableController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** This is all a table needs. Forms with a category find their list of choices here too. */
@RestController
@RequestMapping("/api/categories")
class CategoryController extends AtTableController<Category> {
  CategoryController(Database database) {
    super(Category.TYPE, database);
  }
}
