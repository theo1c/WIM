# Stage 10: AI log

## Tools
- Claude (claude.ai)

## Key requests
### 1. MariaDB in Docker and the schema
- Asked: to move the data to MariaDB, in a container, for my WeldStock model.
- Got: docker-compose.yml (MariaDB 11.4, volume, healthcheck, passwords from .env), .env.example, database/schema.sql with users, categories and items (foreign keys, ENUM for level, BOOLEAN for reordered) and the test data.

### 2. Backend on the database
- Asked: routes that use the database safely.
- Got: a connection pool in db.js, a startup check in server.js, parameterized queries only, a LEFT JOIN that returns category_name, GET /categories, and the foreign key error turned into a 400.
- I checked by hand: category_id 99 returns 400, and a name containing DROP TABLE is saved as plain text.

### 3. Editing from the detail page
- Asked: the missing update operation in the interface.
- Got: ItemForm reused for adding and editing (initial values, onSubmit, submitLabel), a category select filled from /categories, edit and delete on the detail page, and the category label on the cards.
