import { type RouteConfig, index, route, layout } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('login', 'routes/login.tsx'),
  route('signup', 'routes/signup.tsx'),
  route('topics', 'routes/topics.tsx'),
  route('topics/:slug', 'routes/topics.$slug.tsx'),
  route('initiatives/:id', 'routes/initiatives.$id.tsx'),
  route('dashboard', 'routes/dashboard.tsx'),
] satisfies RouteConfig;
