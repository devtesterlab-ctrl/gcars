---
name: gzcars
description: >-
  Identidad de marca, reglas de producto, sistema visual, personalización multi-tenant y convenciones
  técnicas de GZCars. Usala siempre que crees, edites o revises pantallas, textos, componentes,
  estilos o funcionalidades de GZCars o de los catálogos/cotizadores de sus agencias.
---

# GZCars · Identidad, Producto y Sistema Visual

## 1. Identidad de Marca y Producto

**GZCars** (`gzcars.com.ar`) es una plataforma SaaS multi-tenant para concesionarias y agencias de autos usados en Argentina. Cada agencia opera en su propio subdominio (`tuagencia.gzcars.com.ar`) o dominio propio (Plan Pro).

### Productos y Servicios
- **Servicio A — Catálogo Digital**: stock actualizado con filtros, ficha técnica, galería/video, estado (`AVAILABLE`, `RESERVED`, `PREPARATION`, `SOLD`), consulta directa por WhatsApp, placa para Instagram Stories y publicación en Feed.
- **Servicio B — Cotizador de Vehículos**: formulario guiado de tasación/permuta (con slider de kilometraje y marcas/modelos argentinos) que registra la consulta en el panel de la agencia y envía aviso por email con botón directo a WhatsApp.
- **Combo A + B**: Catálogo y Cotizador unificados bajo el mismo link.
- **Servicios de Marketing**: paquetes a medida (Meta Ads / Google Ads, gestión de Instagram, branding para Stories y armado integral).
- **Política comercial en landing**: no mostrar precios de referencia en la web pública de GZCars; derivar consultas comerciales a registro/prueba gratuita o WhatsApp.

### Tono y Comunicación
- **Idioma**: español rioplatense con voseo natural (*elegí, probá, cotizá, tu agencia, cargá*).
- **Estilo**: directo, claro, orientado a vender autos, sin tecnicismos innecesarios para el agenciero y sin texto de relleno.
- **Legales**: respetar `NEXT_PUBLIC_LEGAL_ENTITY`, `NEXT_PUBLIC_CONTACT_EMAIL`, páginas `/terminos` y `/privacidad`, y zona horaria `America/Argentina/Buenos_Aires`.

---

## 2. Sistema Visual de GZCars

### Paleta Oficial (Neutra / Monocromática)
Definida en [globals.css](file:///E:/0%20-%20Dise%C3%B1o%20web/GCars/app/globals.css):

| Rol | Token / Uso | Hex |
| :--- | :--- | :--- |
| Negro puro | Primario oscuro, botones CTA principales, hero, footer | `#050505` |
| Carbón | Texto principal | `#151515` |
| Pizarra | Texto secundario, énfasis neutro, hover de bordes | `#2F3437` |
| Gris metálico | Subtítulos y textos secundarios sobre fondo oscuro | `#A6A6A6` |
| Fondo claro | Background general de la app y secciones claras | `#F3F5F7` |
| Superficie | Tarjetas, modales, inputs | `#FFFFFF` |
| Borde | Divisores y bordes de cards/tablas | `#D9E2E8` |
| WhatsApp (única excepción fija) | Íconos y botón flotante de WhatsApp en todo el proyecto | `#25D366` |

**Reglas de color:**
- No introducir rojos, azules ni verdes arbitrarios en la marca GZCars (la paleta invita a que cada agencia elija su propio color de resalto).
- Todo ícono de WhatsApp en cards, botones o botón flotante (`WhatsAppFloat`) conserva su verde característico `#25D366`.
- En el hero de video de la landing principal (`HeroVideo`), no agregar overlays oscuros extra encima del video.

### Tipografías
Configuradas en [layout.tsx](file:///E:/0%20-%20Dise%C3%B1o%20web/GCars/app/layout.tsx) y [globals.css](file:///E:/0%20-%20Dise%C3%B1o%20web/GCars/app/globals.css):
- **Principal / Display (`--font-display`)**: `Michroma` (`font-weight: 400`, `letter-spacing: -0.02em`) para `h1`, `h2` y títulos destacados.
- **Secundaria / Cuerpo (`--font-sans`)**: `Montserrat` (`300` Light por defecto en `body`; `600`/`700` para resaltar datos, botones y etiquetas).

### Componentes y Consistencia UI
- **Cards de la landing**: unificadas con estética limpia sobre `#FFFFFF`, borde `#D9E2E8`, radios amplios (`rounded-3xl`) y botones consistentes.
- **Navegación**: mostrar indicador de carga superior (`NavigationProgress`) al cambiar de pantalla.
- **Favicon y Logo**: favicon en `public/ico-gzcars.png` y logo de GZCars en `LogoMark` (`HomeNavbar` y footer).

---

## 3. Arquitectura de Planes y Personalización (Sitios de Agencias)

La única fuente de verdad de límites y permisos está en [plan-config.ts](file:///E:/0%20-%20Dise%C3%B1o%20web/GCars/lib/plan-config.ts):

- **Starter** (prueba gratuita de 5 días corridos, suspensión automática al vencer):
  - 6 autos activos, 2 fotos/auto, 1 usuario, 1 email de cotizador/día.
  - Subdominio `.gzcars.com.ar` y color de resalto personalizado (`--brand-primary`).
- **Plus**:
  - 20 autos activos, 5 fotos/auto, hasta 5 destacados, etiquetas comerciales, 5 emails/día, 2 usuarios.
  - Logo propio, imágenes de portada (Catálogo y Cotizador, con opción de usar la misma), QR descargable, exportar consultas CSV.
- **Pro**:
  - 45 autos activos, 10 fotos/auto + video de hasta 10s, destacados ilimitados, 20 emails/día, 5 usuarios.
  - Instagram Business + placa Stories, colores de fondo y texto libres (`--site-bg`, `--site-text`), 3 diseños de card (**Clásica**, **Minimal**, **Moderm**), textos editables en ambos Heros, "Quiénes somos" y horarios editables, **Google Maps embebido en el footer**, marca blanca (sin pie GZCars) y dominio propio.
- **Pendiente futuro (extra Plan Pro)**: integración OAuth con Mercado Libre (Autos `MLA1744`).

### Reglas de Personalización en `app/sites/[domain]/`
- Usar las variables CSS `--brand-primary`, `--brand-primary-foreground`, `--site-bg` y `--site-text`.
- Todo elemento de acento del catálogo, cotizador y "Quiénes somos" debe responder a `--brand-primary` (excepto el ícono de WhatsApp `#25D366` y los íconos que por contraste van en negro).
- En la configuración del panel, los selectores de diseño de card deben mostrar una vista previa visual de cada estilo antes de elegir.

---

## 4. Stack y Checklist de Verificación

- **Stack**: Next.js (App Router), TypeScript, Tailwind CSS v4, Prisma + PostgreSQL (Neon), Cloudflare R2 (imágenes/videos), Resend (emails con registro en `email_logs`), Cloudflare Turnstile.
- **Panel Admin (`/admin` y `/admin/estado`)**: monitorea espacio en Neon, espacio en Cloudflare R2 y contador diario de emails por categoría (`QUOTE`, `VERIFICATION`, `PASSWORD_RESET`, `SYSTEM_TEST`, `OTHER`).
- **Verificación obligatoria** después de editar código en `E:\0 - Diseño web\GCars`:
  1. Si se modificó `prisma/schema.prisma`, ejecutar `npx prisma db push`.
  2. Ejecutar `npx tsc --noEmit` y `npm run lint` y confirmar código de salida `0`.
