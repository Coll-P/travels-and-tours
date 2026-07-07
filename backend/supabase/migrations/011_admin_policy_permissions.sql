-- Allow authenticated users to evaluate admin-only RLS policies.
-- The function returns only a boolean for the current user.

grant execute on function public.is_admin() to authenticated;
