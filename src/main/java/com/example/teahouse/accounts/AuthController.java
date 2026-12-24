package com.example.teahouse.accounts;

import dev.atscript.auth.spring.AtAuthController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Signing in and out, forgotten passwords, invitations: all of it comes with {@link AtAuthController}. */
@RestController
@RequestMapping("/api/auth")
class AuthController extends AtAuthController {}
