# AndriuDex - Developer Portfolio

## Editor del portafolio

El panel en `/admin` permite editar perfil, foto, contacto, proyectos (con enlace a demo), habilidades, experiencia, idiomas y certificaciones en español e inglés. El sitio público y los PDF usan `src/data/portfolio.json`. El PDF puede previsualizarse con cambios sin guardar.

### Probar localmente

En PowerShell:

```powershell
$env:ADMIN_LOCAL = "1"
npm run dev -- -H 127.0.0.1 -p 4194
```

Abre `http://127.0.0.1:4194/admin`. El acceso local solo se habilita en desarrollo, con ese indicador y una dirección de loopback. Guardar aquí escribe los archivos locales.

### Activar el panel privado en Vercel

1. Conecta Vercel con `Andriu-Dex/Andriu-Dex`. Usa `main` como rama de producción y confirma su URL HTTPS.
2. En GitHub, registra una GitHub App privada desde **Settings → Developer settings → GitHub Apps**. Usa la URL de producción como página principal y añade `https://TU-DOMINIO/api/admin/callback` como URL de callback. Puedes desactivar los webhooks. Otorga **Contents: Read and write** e instálala solo en `Andriu-Dex/Andriu-Dex`.
3. Configura estas variables de entorno de **producción** en Vercel y vuelve a desplegar:

   | Variable | Valor |
   | --- | --- |
   | `ADMIN_ORIGIN` | Origen HTTPS exacto del sitio, sin barra final |
   | `GITHUB_CLIENT_ID` | Client ID de la GitHub App |
   | `GITHUB_CLIENT_SECRET` | Client secret de la GitHub App |
   | `ADMIN_SESSION_SECRET` | Secreto aleatorio de al menos 32 caracteres. Genera uno con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |

4. Abre `/admin` desde el mismo dominio y autoriza tu cuenta `Andriu-Dex`. Comprueba una vista previa y un guardado. El editor publica un commit de contenido en `main` y la integración de Vercel despliega ese commit. La rama debe permitir que la cuenta autorizada escriba contenido. Si la rama cambia mientras editas, el panel pide recargar para evitar sobrescribir cambios.

[Registro de una GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)

Un portafolio moderno y profesional construido con Next.js, React, TypeScript y Tailwind CSS.

## 🚀 Tecnologías Utilizadas

- **Frontend**: Next.js 15, React 18, TypeScript
- **Estilos**: Tailwind CSS v4 con @apply
- **Arquitectura**: Componentes modulares con POO
- **Renderizado**: SSR/SSG con App Router
- **Optimización**: SEO optimizado

## 📁 Estructura del Proyecto

```
src/
├── app/                     # App Router de Next.js
│   ├── globals.css         # Estilos globales
│   ├── layout.tsx          # Layout principal
│   └── page.tsx            # Página de inicio
├── components/             # Componentes reutilizables
│   ├── common/            # Componentes comunes
│   │   ├── Header/        # Navegación principal
│   │   ├── Footer/        # Pie de página
│   │   └── Layout/        # Layout wrapper
│   └── home/              # Componentes del Home
│       ├── hero-section/   # Sección hero
│       ├── about-section/  # Sección sobre mí
│       ├── projects-section/ # Sección proyectos
│       └── contact-section/  # Sección contacto
├── data/                  # Datos del portafolio
│   └── portfolio-data.ts  # Información personal y proyectos
└── types/                 # Definiciones de TypeScript
    └── portfolio.ts       # Interfaces del portafolio
```

## 🎨 Convenciones de Código

### Nomenclatura

- **Archivos**: CamelCase (`HeroSection.tsx`)
- **Componentes**: PascalCase (`HeroSection`)
- **Variables**: camelCase (`personalInfo`)
- **Clases CSS**: dash-case con sufijo único (`hero-container-hs`)

### Sufijos CSS

Cada componente tiene un sufijo único para evitar conflictos:

- Header: `-hc` (header-component)
- Footer: `-ft` (footer)
- HeroSection: `-hs` (hero-section)
- AboutSection: `-as` (about-section)
- ProjectsSection: `-ps` (projects-section)
- ContactSection: `-cs` (contact-section)
- Layout: `-ly` (layout)

## 🚀 Características

### ✅ Implementado

- [x] Diseño responsivo y moderno
- [x] Navegación suave entre secciones
- [x] Sección Hero con gradiente y animaciones
- [x] Sección About con skills categorizadas
- [x] Sección Projects con filtros (featured/otros)
- [x] Formulario de contacto funcional
- [x] Footer con links sociales
- [x] Estilos modulares con Tailwind CSS
- [x] Tipado completo con TypeScript
- [x] Optimización SEO
- [x] Soporte para modo oscuro

### 🔄 Por Implementar

- [ ] Integración con API de email para el formulario
- [ ] Descarga de CV funcional
- [ ] Animaciones con Framer Motion
- [ ] Blog/artículos section
- [ ] Galería de imágenes de proyectos
- [ ] Internacionalización (i18n)
- [ ] PWA capabilities
- [ ] Analytics integration

## 🛠️ Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Construir para producción
npm run build

# Ejecutar en producción
npm start

# Linting
npm run lint
```

## 📝 Configuración

### Datos del Portafolio

Editar `src/data/portfolio-data.ts` para personalizar:

- Información personal
- Skills y niveles
- Proyectos destacados
- Información de contacto

### Estilos

Los estilos están organizados de forma modular:

- `globals.css`: Estilos globales y configuración de Tailwind
- Cada componente tiene su propio archivo CSS
- Uso de `@apply` para reutilización de estilos

## 📱 Características Responsive

El portafolio está optimizado para:

- 📱 Móviles (320px+)
- 📱 Tablets (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Large screens (1280px+)

## 🎯 SEO y Performance

- Meta tags optimizados
- Estructura semántica HTML5
- Lazy loading de imágenes
- Optimización de Core Web Vitals
- Sitemap automático
- Open Graph y Twitter Cards

## 🤝 Contribución

1. Fork el proyecto
2. Crea una branch (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -m 'Agregar nueva característica'`)
4. Push a la branch (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

---

**Desarrollado con ❤️ por AndriuDex**
