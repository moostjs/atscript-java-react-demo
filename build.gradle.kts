import com.github.gradle.node.npm.task.NpmTask
import com.github.gradle.node.npm.task.NpxTask

plugins {
  java
  id("org.springframework.boot") version "4.2.1"
  id("dev.atscript") version "0.1.4"
  id("com.github.node-gradle.node") version "7.1.0"
}

repositories { mavenCentral() }

tasks.withType<JavaCompile> { options.release = 17 }

dependencies {
  implementation(platform(org.springframework.boot.gradle.plugin.SpringBootPlugin.BOM_COORDINATES))
  // users who sign in; brings the tables and the workflows with it
  implementation("dev.atscript:atscript-auth-spring-boot-starter:0.1.4")
  // roles
  implementation("dev.atscript:atscript-arbac-spring-boot-starter:0.1.4")
  implementation("org.springframework.boot:spring-boot-starter-jdbc")
  // the API at /swagger-ui.html
  implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:3.3.0")
  runtimeOnly("org.xerial:sqlite-jdbc:3.55.0.0")

  testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
  testImplementation("org.springframework.boot:spring-boot-starter-security-test")
  testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

// ---- Node, for the Atscript tools and the web page: fetched into .gradle/, nothing has to be installed

node {
  download = true
  version = "24.24.0"
}

val fetchedNode = tasks.nodeSetup.flatMap { it.nodeDir }.map { dir ->
  dir.file(if (System.getProperty("os.name").startsWith("Windows")) "node.exe" else "bin/node").asFile.path
}

// ---- Models: src/main/atscript/*.as become records in com.example.teahouse.models

atscript {
  packageName = "com.example.teahouse.models"
  node = fetchedNode
}

tasks.generateAtscript { dependsOn(tasks.npmInstall) }

// ---- Database: creates teahouse.db, and changes it after a change of the models

val syncDatabase by tasks.registering(NpxTask::class) {
  group = "application"
  description = "Creates the tables, or changes them after a change of the models."
  dependsOn(tasks.npmInstall)
  command = "asc"
  args = listOf("db", "sync", "--yes")
}

// ---- Web page: web/ is built into the jar, and served by Spring Boot

val webPage by tasks.registering(NpmTask::class) {
  description = "Builds the web page."
  dependsOn(tasks.npmInstall)
  args = listOf("run", "build")
  inputs.dir("web")
  inputs.files("package.json", "package-lock.json")
  outputs.dir(layout.buildDirectory.dir("web"))
}

tasks.processResources { from(webPage) { into("static") } }

tasks.register<NpmTask>("web") {
  group = "application"
  description = "Serves the web page at http://localhost:5173 and shows changes of it at once. Needs bootRun beside it."
  dependsOn(tasks.npmInstall)
  args = listOf("run", "dev")
}

tasks.bootRun { dependsOn(syncDatabase) }

// ---- Tests: in a database of their own

val syncTestDatabase by tasks.registering(NpxTask::class) {
  dependsOn(tasks.npmInstall)
  val database = layout.buildDirectory.file("test.db")
  doFirst { delete(fileTree(layout.buildDirectory) { include("test.db*") }) }
  environment = mapOf("TEAHOUSE_DB" to database.get().asFile.path)
  command = "asc"
  args = listOf("db", "sync", "--yes")
}

tasks.test {
  dependsOn(syncTestDatabase)
  useJUnitPlatform()
  environment("TEAHOUSE_DB", layout.buildDirectory.file("test.db").get().asFile.path)
}
