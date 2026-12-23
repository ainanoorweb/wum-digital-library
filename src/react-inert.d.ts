import 'react';

// React 18 passes `inert` through but its types do not know the attribute. Remove this with React 19.
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match React's own declaration
  interface HTMLAttributes<T> {
    inert?: '';
  }
}
