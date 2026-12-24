package com.example.teahouse.web;

import com.example.teahouse.models.TablePreset;
import dev.atscript.db.Database;
import dev.atscript.spring.AtPresetsController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Columns, filters and sorting that users save under a name, for themselves or for everyone. */
@RestController
@RequestMapping("/api/presets")
class PresetsController extends AtPresetsController<TablePreset> {
  PresetsController(Database database) {
    super(TablePreset.TYPE, database);
  }
}
