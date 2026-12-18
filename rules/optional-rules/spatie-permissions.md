# Spatie permissions (only if the project uses spatie/laravel-permission)

**Scope:** files under `app/Models/**`, `app/Http/**`, `app/Policies/**`, `database/seeders/**`.

1. Read roles with `getRoleNames()` or `hasRole()`, not through the `roles` relation, in views
   and serializers. Why: the relation is a query per row, and it breaks under
   `Model::shouldBeStrict()` when it is not eager-loaded.

2. Check permissions with `can()` or `hasPermissionTo()`, never by comparing role names in an
   `if`. Why: a role check hard-codes the role list, and the first time roles are regrouped the
   permission is silently wrong.

3. Define roles and permissions in a seeder or a config file, not by hand in the admin. Why: a
   hand-made role exists in one environment only, and production then fails an authorization
   that passed in staging.

4. Reset the permission cache in the same deploy step that changes roles. Why: a cached role map
   outlives the seeder and leaves users with yesterday's permissions.
