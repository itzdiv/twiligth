-- Revert insecure admin assignments: drop self-admin policy and drop auto-first-user trigger/function

-- Drop the policy that allowed authenticated users to insert their own admin role
DROP POLICY IF EXISTS "Users can insert their own admin role" ON public.user_roles;

-- If you previously allowed self-admin inserts via the migration file, remove that file or keep it but this migration will undo its effects.

-- Drop trigger that auto-assigns admin to first user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Drop the function that performed the insert
DROP FUNCTION IF EXISTS public.handle_new_user();
