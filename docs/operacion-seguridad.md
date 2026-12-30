# Operación, seguridad y aspectos legales del sitio

Guía de las tareas que **no se resuelven con código** y que debe hacer una persona
con acceso a las cuentas (GG). Surge de la auditoría externa del 12/12/2026
(códigos S = seguridad, L = legal). Ninguna tarea requiere compartir contraseñas.

## Lanzamiento: orden exacto

| Paso | Quién | Qué | Resultado |
|---|---|---|---|
| 1 | GG | Probar el formulario en la vista previa del PR 2 (ver "Prueba del formulario"). | Consulta verificada, no Spam. |
| 2 | GG | Mergear el PR 1 y después el PR 2. | BETA nueva en cds-web.com.ar, oculta para Google. Wix sin cambios. |
| 3 | GG | Verificación en dos pasos en GitHub y Netlify (S1). | Cuentas protegidas antes de abrir el sitio al público. |
| 4 | GG | Netlify: agregar los dominios y cambiar su DNS (ver "Reemplazo del sitio Wix", pasos 1 a 4). Esperar el certificado HTTPS. | www.clavedesoft.com.ar ya muestra el sitio nuevo. |
| 5 | Claude | Con el DNS listo, abrir el PR de lanzamiento: `SITIO_DOMINIO_DEFINITIVO = "si"` y `SITIO_INDEXAR = "si"`. | — |
| 6 | GG | Mergear el PR de lanzamiento y probar las redirecciones (paso 6 de "Reemplazo del sitio Wix"). | Todos los dominios llevan a www.clavedesoft.com.ar; Google puede indexar. |
| 7 | GG | Google Search Console (ver abajo). | Google conoce el sitio nuevo y la mudanza. |
| 8 | GG | Una semana después, dar de baja el plan de Wix (sin cancelar dominios registrados ahí: transferirlos antes). | — |

No hacer el paso 5 antes del 4: si el interruptor de dominio se enciende mientras
clavedesoft.com.ar sigue en Wix, cds-web.com.ar redirigiría al sitio viejo.

### Google Search Console (paso 7, 20 minutos)
1. Entrar a search.google.com/search-console con la cuenta de Google de la empresa.
2. **Agregar propiedad > Dominio:** `clavedesoft.com.ar`. Google muestra un registro TXT
   (`google-site-verification=...`): cargarlo en el DNS de clavedesoft.com.ar y tocar
   **Verificar** (puede tardar unos minutos).
3. Repetir para `clavedesoft.com` (es el dominio que Google tiene indexado hoy).
4. En la propiedad `clavedesoft.com.ar`: **Sitemaps** > escribir `https://www.clavedesoft.com.ar/sitemap.xml` > Enviar.
5. En la propiedad `clavedesoft.com`: **Configuración > Cambio de dirección** > elegir
   `clavedesoft.com.ar` > Validar y actualizar. Google comprueba las redirecciones 301.
6. **Inspección de URLs:** pegar `https://www.clavedesoft.com.ar/` > **Solicitar indexación**.
   Repetir con /cds-erp, /cds-web y /contacto.
7. Opcional: Bing Webmaster Tools > Importar desde Google Search Console.
8. Revisar la sección **Páginas** a la semana y al mes: las URLs viejas de Wix deben
   figurar como "Página con redirección" y las nuevas como indexadas.

## Antes del lanzamiento (bloqueante)

### S1. Accesos a las cuentas (20 minutos)
1. **GitHub, cuenta personal:** Settings > Password and authentication > Two-factor
   authentication > activar con una app autenticadora (Microsoft Authenticator,
   Google Authenticator). Guardar los códigos de recuperación fuera de la PC.
2. **GitHub, organización Systems-World:** Settings > Authentication security >
   "Require two-factor authentication for everyone".
3. **GitHub, repositorio sitio-cds:** Settings > Advanced Security > activar
   Dependabot alerts, Dependabot security updates, Secret scanning y Push protection.
4. **GitHub, repositorio sitio-cds:** Settings > Rules > Rulesets > New branch ruleset
   "proteger-main", destino `main`, marcar "Restrict deletions" y "Block force pushes".
5. **Netlify (tecnico@clavedesoft.com.ar):** User settings > Security > Two-factor
   authentication > activar con app autenticadora.

### Textos legales (abogados)
Decisión de GG (12/12/2026): la casilla del formulario queda con texto genérico y el
texto definitivo lo completan los abogados. Se publican CUIT y domicilio legal
(J. Salguero 2731, CABA, Argentina), definidos en `src/data/sitio.ts` (`cuit`, `domicilioLegal`).
- `/privacidad` → `src/pages/privacidad.astro`
- `/terminos` → `src/pages/terminos.astro`
- Casilla del formulario → `src/pages/contacto.astro`

**Todo lo que esté en esas páginas se publica tal cual** (son páginas públicas). Pegar
el texto definitivo completo, sin marcas del tipo "[COMPLETAR]". Los comentarios del
bloque inicial entre `---` no se publican.

### Prueba del formulario en la vista previa (10 minutos)
1. Enviar una consulta con un email real: debe llevar a `/gracias` y llegar el aviso a
   comercial@ con el campo `verificacion` completo.
2. Enviar con un email mal escrito (por ejemplo `nombre@gmial.com`): debe mostrarse el
   error sin borrar lo escrito.
3. En Netlify > Forms > contacto, revisar que las consultas aparezcan como **verificadas**
   y no en **Spam**. Si caen en Spam, avisar: hay que ajustar el reenvío.

## Reemplazo del sitio Wix (SEO1)

Decisión de GG (12/12/2026): este sitio reemplaza al de Wix y responde en
clavedesoft.com, clavedesoft.com.ar, systemsworld.com.ar y cds-web.com.ar.
Dirección principal elegida: **https://www.clavedesoft.com.ar**.

**Qué ya hace el código**
- Todos los dominios (y sus www) redirigen con 301 a la dirección principal,
  conservando la página pedida. Lista en `src/data/indexacion.mjs`
  (`DOMINIOS_DEL_SITIO`); dirección principal en `DOMINIO` (una sola línea).
- Las 15 páginas viejas de Wix redirigen a su equivalente nuevo (`netlify.toml`),
  así no se pierde el posicionamiento ni quedan enlaces rotos.

**Interruptor de dominio** (`netlify.toml`, `SITIO_DOMINIO_DEFINITIVO`): mientras esté en
`"no"`, el sitio sigue en cds-web.com.ar y no redirige a ningún otro dominio. Así se puede
publicar la BETA sin riesgo aunque clavedesoft.com.ar todavía muestre el sitio de Wix.

**Qué hace GG, en este orden, el día del cambio**
1. **Antes de tocar nada:** en el panel DNS actual de cada dominio, sacar una captura de
   todos los registros. En especial **MX, TXT (SPF/DKIM/DMARC) y CNAME de correo**:
   el correo @clavedesoft.com.ar no debe verse afectado.
2. **Netlify > proyecto > Domain management > Add a domain:** agregar
   `www.clavedesoft.com.ar` y marcarlo como *primary domain*. Agregar como *domain aliases*
   `clavedesoft.com.ar`, `clavedesoft.com`, `www.clavedesoft.com`, `systemsworld.com.ar`,
   `www.systemsworld.com.ar`, `cds-web.com.ar` y `www.cds-web.com.ar`.
3. **DNS de cada dominio, cambiando SOLO los registros del sitio web** (dejar MX y TXT
   como están):
   - Dominio sin www (raíz): registro `A` → `75.2.60.5` (balanceador de Netlify), o
     `ALIAS/ANAME` → `apex-loadbalancer.netlify.com` si el proveedor lo permite.
   - `www`: registro `CNAME` → `cds-web-beta.netlify.app`.
   - Borrar los registros `A`/`CNAME` viejos que apuntan a Wix (solo los del sitio web).
   - Si el dominio usa los servidores de nombres de Wix, primero hay que recrear
     **todos** los registros (incluido el correo) en el nuevo DNS y recién después
     cambiar los servidores de nombres en NIC.ar. Ante la duda, consultar antes.
4. **Netlify > Domain management > HTTPS:** esperar a que el certificado incluya todos
   los dominios (Netlify lo emite solo; puede tardar hasta 24 h después del DNS).
5. **Activar los interruptores** (solo con los pasos 1 a 4 terminados): en `netlify.toml`
   poner `SITIO_DOMINIO_DEFINITIVO = "si"` y `SITIO_INDEXAR = "si"`, y publicar (merge a main).
6. **Probar:** abrir `http://clavedesoft.com.ar`, `https://www.clavedesoft.com/clientes`,
   `https://cds-web.com.ar` y `https://systemsworld.com.ar`: todos deben terminar en
   https://www.clavedesoft.com.ar. Si algo falla, volver los dos interruptores a "no".
7. **Google Search Console:** verificar las propiedades de `clavedesoft.com.ar` y de
   `clavedesoft.com` (verificación por DNS). En la de clavedesoft.com usar
   *Settings > Change of address* hacia www.clavedesoft.com.ar, porque Google hoy tiene
   indexado www.clavedesoft.com.
   Enviar el sitemap (`/sitemap.xml`).
8. **Wix:** dar de baja el plan recién cuando los pasos 1 a 6 funcionen. No cancelar el
   dominio si está registrado a través de Wix: transferirlo antes.

## Rutina

### S3 y L4. Conservación y borrado de consultas (trimestral, 10 minutos)
Netlify guarda cada consulta sin fecha de vencimiento. La política promete borrar a los
12 meses las consultas que no se convirtieron en clientes.
1. Netlify > proyecto > Forms > contacto > Download as CSV (copia de respaldo, guardarla
   en una carpeta con acceso restringido).
2. Borrar en Netlify las consultas de más de 12 meses (botón Delete de cada envío).
3. Borrar también esas consultas del buzón comercial@ y del CRM, salvo clientes.
4. Revisar quién tiene acceso al proyecto en Netlify (Team > Members).

No se automatizó a propósito: el borrado automático necesita una clave de acceso
(token) de Netlify con permisos sobre toda la cuenta, que sería un riesgo mayor que
el problema que resuelve.

### Medición de clics (alta única de 5 minutos, después mensual)
1. Netlify > proyecto clavedesoft > Project configuration > Environment variables > Add a variable.
   Nombre: `MEDICION_CLAVE`. Valor: una contraseña nueva de 12 caracteres o más, sin acentos.
   Marcarla como secreta y no reutilizar otra. No compartirla por chat ni email.
2. Volver a publicar el sitio (Deploys > Trigger deploy) para que la tome.
3. Abrir https://www.clavedesoft.com.ar/api/medicion. Usuario: cualquiera. Contraseña: la del paso 1.
4. El informe muestra los últimos 7 y 30 días. Sin la variable, los clics se cuentan igual
   pero el informe no se puede abrir.

Son conteos orientativos: una persona que hace dos clics suma dos.

### L3. Bajas de comunicaciones comerciales
- Agregar al pie de cada email comercial:
  > Recibís este correo porque lo autorizaste en nuestro sitio web. Si no querés recibir
  > más información comercial, respondé este mensaje con la palabra BAJA. Conforme al
  > artículo 27 de la Ley 25.326 podés solicitar el retiro o bloqueo de tus datos.
- Registrar las bajas (planilla con fecha y email) y procesarlas en 5 días hábiles.
- Para llamadas comerciales, consultar antes el Registro Nacional No Llame (Ley 26.951).

### S5. Dependencias (mensual)
Dependabot abre un pull request por mes con las actualizaciones agrupadas. Revisar la
vista previa de Netlify de ese PR y, si el sitio se ve bien, aprobar el merge.

## Al lanzar

### S6. HSTS preload
El sitio ya envía la cabecera con `preload`, pero eso solo no hace nada: hace falta pedir
la inclusión. **Atención:** la inclusión de `clavedesoft.com.ar` obligaría a usar https en
TODOS sus subdominios (correo web, sistemas internos, accesos de clientes, etc.). Antes de
pedirla, relevar los subdominios existentes con el proveedor de DNS y confirmar que todos
funcionan con https. Si hay dudas, no pedirla: el sitio ya está protegido sin preload.
1. Entrar a hstspreload.org, escribir `clavedesoft.com.ar` y revisar los requisitos.
2. Recién con el relevamiento hecho, enviar el pedido. La inclusión y la baja tardan semanas.

### S7. Correo del dominio (SPF, DKIM y DMARC)
Objetivo: que nadie pueda mandar mails falsos "de comercial@clavedesoft.com.ar" a
quienes llegan por el sitio.
1. En mxtoolbox.com, revisar `clavedesoft.com.ar` con las pruebas SPF Record Lookup,
   DMARC Lookup y DKIM Lookup.
2. **SPF:** debe existir un registro TXT que empiece con `v=spf1` e incluya al proveedor
   de correo (Google Workspace: `include:_spf.google.com`; Microsoft 365:
   `include:spf.protection.outlook.com`; hosting propio: consultar al proveedor) y
   terminar en `~all` o `-all`. Debe haber **uno solo**.
3. **DKIM:** activarlo desde el panel del proveedor de correo y cargar el registro que indique.
4. **DMARC:** crear un TXT en `_dmarc.clavedesoft.com.ar` con
   `v=DMARC1; p=none; rua=mailto:tecnico@clavedesoft.com.ar`
   Después de 4 semanas sin problemas en los informes, pasar a `p=quarantine`.
5. **cds-web.com.ar no envía correo.** En Netlify DNS, agregar para que nadie lo use
   para suplantar:
   - TXT en `cds-web.com.ar`: `v=spf1 -all`
   - TXT en `_dmarc.cds-web.com.ar`: `v=DMARC1; p=reject;`

### L6. Data Fiscal (ARCA)
Consultar con el contador si Systems World S.A. debe exhibir el formulario Data Fiscal
(código QR) en el sitio. Si corresponde, pedir el código desde la web de ARCA y avisar
para agregarlo al pie.

### Verificación externa (5 minutos)
- securityheaders.com con `https://www.clavedesoft.com.ar` (esperado: A o A+).
- ssllabs.com/ssltest con `www.clavedesoft.com.ar` (esperado: A o A+).
