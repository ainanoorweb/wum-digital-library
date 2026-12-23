# Plan

## Sitemap

| Group           | Routes                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Discover        | `/`, `/search`, `/book/:id`, `/explore`, `/e-resources`, `/research-guides`, `/research-guides/:dept`, `/her-research`, `/heritage` |
| Use the library | `/visit`, `/services`, `/remote-access`, `/events`, `/news`, `/gift-a-book`                                                         |
| About           | `/about`, `/staff`, `/faq`, `/contact`, `/accessibility`, `/privacy`                                                                |
| Signed in       | `/login`, `/my`, `/my/reader/:id`, `/my/bookings`, `/my/thesis`, `/my/circles`, `/my/papers`, `/my/reserves`, `/my/requests`        |
| Librarian       | `/admin`                                                                                                                            |

## Components

- **Motion:** InkReveal, SplitText, TileDivider, Magnetic, MagneticButton, ParallaxLayer, CountUp, PageTransition, Loader, Cursor
- **UI:** KashiStar, Modal, Tabs, Field, Status, Rating, Cover, BookCard, Empty, Loading, Toaster
- **Layout:** Header with mega-menu, Footer, CommandPalette, AccessPanel, PageHead, MyShell
- **Three.js:** Sky3D, with StarMap2D as the flat version
- **Features:** SearchBar, ShelfMap, CiteBox, ZoomViewer, Tour, PdfReader, PulsePanel, RehnumaPanel, RequestForm, Charts

## Phases

- [x] 1. Scaffold, tokens, fonts, layout, navigation, footer, theme and language
- [x] 2. Motion primitives, loader, home page
- [x] 3. Search, book page, e-resources, remote access
- [x] 4. Constellation, Her Research, Heritage, Visit with Shelf Finder, library pulse
- [x] 5. Services, events, news, gift a book, about pages, accessibility panel
- [x] 6. Demo sign-in, My Library, reader, bookings, thesis, circles, librarian desk
- [x] 7. Rehnuma, offline support, Lite mode, SEO, performance, tests
- [x] 8. Deploy
