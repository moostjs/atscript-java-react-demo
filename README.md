# Teahouse: a demo of Atscript for Java with React

The back office of a small tea trader, made with [Atscript for Java](https://java.atscript.dev) and Spring Boot, with a page in React. It has tables, forms, users, roles, and an order that waits for someone's approval. It is small enough to read in an evening, and it works like a real application.

![The products, as someone in the warehouse sees them](docs/products.png)

The idea: a file such as [`catalog.as`](src/main/atscript/catalog.as) says once what a product is. The Java records, the checks, the database table, the REST endpoints, the table in the browser and its forms all follow from it.

Prefer a page in Vue? The same application is in [atscript-java-demo](https://github.com/moostjs/atscript-java-demo).

## Run it

You need a JDK, 17 or later. Nothing else: no database server, and no Node.

```sh
git clone https://github.com/moostjs/atscript-java-react-demo.git
cd atscript-java-react-demo
./gradlew bootRun
```

With Maven it is `./mvnw spring-boot:run`, and on Windows `gradlew` or `mvnw` without the `./`.

Open <http://localhost:8080> and sign in as one of three people. The password is `teahouse demo` for all of them:

| | Role | Sees |
| --- | --- | --- |
| `ann` | admin | everything, approves large orders, invites others; signs in with a code from an email as well |
| `sam` | sales | customers and orders of the north, and not what a product costs us |
| `wim` | warehouse | no prices at all; restocks and ships |

No email is sent: they are all in the **Outbox**, which also opens without signing in. That is where the code for `ann` is.

The first start takes a minute or two: the build fetches its tools into the project folder. To begin again with fresh data, stop the server and delete `teahouse.db`.

## Try this

1. Sign in as `sam` and as `wim`, in two browsers. The pages are the same files; what is missing for one of them was never sent.
2. As `sam`, order 900 of something. The answer comes from Java, and is shown at the right field.
3. Order for more than € 500. The order now waits. Open the **Outbox**, where the emails of this demo are, sign in as `ann`, and follow the link.
4. As `ann`, open the same product in two tabs and save both. The second one is told that someone was faster.
5. Filter and sort a table, and save the view under a name.
6. Change something: give `Product` in [`catalog.as`](src/main/atscript/catalog.as) a field, such as

   ```atscript
   @meta.label 'Best before'
   bestBefore?: string.date
   ```

   and start again. The record, the column in the database, the API, the table and the form have it.

![A new order: the server says that there is not enough in stock](docs/new-order.png)

## Where to look

Every page of the application names the files it is made of. The whole server is about 20 small classes:

| To see | Read |
| --- | --- |
| a table in the smallest form | [`CategoryController`](src/main/java/com/example/teahouse/catalog/CategoryController.java) |
| buttons that run Java methods, one with a form | [`ProductController`](src/main/java/com/example/teahouse/catalog/ProductController.java) |
| who may see and do what | [`Roles`](src/main/java/com/example/teahouse/accounts/Roles.java) |
| a table over several others, and totals | [`orders.as`](src/main/atscript/orders.as), [`OrderLineController`](src/main/java/com/example/teahouse/orders/OrderLineController.java) |
| your own code with the database, in a transaction | [`Orders`](src/main/java/com/example/teahouse/orders/Orders.java) |
| forms in several steps, and an approval by email | [`NewOrder`](src/main/java/com/example/teahouse/orders/NewOrder.java), [`new-order.as`](src/main/atscript/new-order.as) |
| signing in, forgotten passwords, invitations | [`SignIn`](src/main/java/com/example/teahouse/accounts/SignIn.java), [`Accounts`](src/main/java/com/example/teahouse/accounts/Accounts.java) |
| tests | [`RolesTest`](src/test/java/com/example/teahouse/accounts/RolesTest.java), [`OrdersTest`](src/test/java/com/example/teahouse/orders/OrdersTest.java) |
| the web page: one component for all tables, one for all forms | [`TablePage.tsx`](web/src/components/TablePage.tsx), [`RecordPage.tsx`](web/src/components/RecordPage.tsx) |

The API describes itself at `/swagger-ui/index.html` once you are signed in.

```
src/main/atscript/   the models: start here
src/main/java/       the server
src/test/java/       tests
web/                 the web page (React)
build.gradle.kts     the build; pom.xml does the same for Maven
package.json         the Atscript tools and their versions
```

## Work on it

| Gradle | Maven | |
| --- | --- | --- |
| `./gradlew bootRun` | `./mvnw spring-boot:run` | the application, at port 8080 |
| `./gradlew web` | `./mvnw frontend:npm@web` | beside it, the web page at port 5173, which shows changes at once |
| `./gradlew test` | `./mvnw test` | the tests, in a database of their own |
| `./gradlew bootJar` | `./mvnw package` | one jar with everything |

Why there is a `package.json` in a Java project, and what the build does with it, is explained in [Node and npm for Java Developers](https://java.atscript.dev/guide/node). To use PostgreSQL, MySQL or MongoDB instead of SQLite, see [Databases](https://java.atscript.dev/tables/databases).

## Before you make a real application of it

This is a demo. Three things in it must not go online:

- [`Outbox`](src/main/java/com/example/teahouse/web/Outbox.java) shows all emails, with their links, to everyone. Send them instead.
- The secrets in [`application.properties`](src/main/resources/application.properties) are public. Set `WORKFLOW_SECRET` and `DEVICE_SECRET`.
- [`DemoData`](src/main/java/com/example/teahouse/DemoData.java) makes users with a known password. Delete it.

Then go through [Before Going Live](https://java.atscript.dev/users/production).

## License

MIT
