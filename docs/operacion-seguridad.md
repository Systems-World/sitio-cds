# Operación, seguridad y aspectos legales del sitio

Guía de las tareas que **no se resuelven con código** y que debe hacer una persona
con acceso a las cuentas (GG). Surge de la auditoría externa del 12/12/2026
(códigos S = seguridad, L = legal). Ninguna tarea requiere compartir contraseñas.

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

### L1 a L5. Revisión del abogado
Enviar al abogado los textos nuevos (están en el sitio de vista previa):
- Casillas del formulario en `/contacto` (obligatoria de privacidad y opcional de comunicaciones).
- `/privacidad` (actualizada el 12/12/2026).
- `/terminos` (nueva).

Preguntas concretas para el abogado:
- ¿Corresponde inscribir la base de contactos en el Registro Nacional de Bases de Datos (AAIP)?
  Si se inscribe, cargar el número en `src/data/sitio.ts` (campo `inscripcionRNBD`).
- ¿Alcanza el consentimiento expreso de la casilla para la transferencia a Netlify (EE.UU.)
  o conviene además aceptar el acuerdo de tratamiento de datos (DPA) de Netlify?
- ¿Está bien el plazo de conservación de 12 meses y la jurisdicción de los tribunales de CABA?

### L2. Datos del responsable
Cargar el CUIT de Systems World S.A. en `src/data/sitio.ts` (campo `cuit`). Mientras esté
vacío, no se muestra en la política, en los términos ni en el pie.

### Prueba del formulario en la vista previa (10 minutos)
1. Enviar una consulta con un email real: debe llevar a `/gracias` y llegar el aviso a
   comercial@ con el campo `verificacion` completo.
2. Enviar con un email mal escrito (por ejemplo `nombre@gmial.com`): debe mostrarse el
   error sin borrar lo escrito.
3. En Netlify > Forms > contacto, revisar que las consultas aparezcan como **verificadas**
   y no en **Spam**. Si caen en Spam, avisar: hay que ajustar el reenvío.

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

### L3. Bajas de comunicaciones comerciales
- Solo enviar información comercial a quien marcó la casilla opcional (campo
  `acepto_comunicaciones = si` en el aviso).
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
El sitio ya envía la cabecera con `preload`. Cuando el dominio esté estable y **todos**
los subdominios de cds-web.com.ar funcionen con https:
1. Entrar a hstspreload.org, escribir `cds-web.com.ar` y verificar que no haya errores.
2. Enviar el pedido. La inclusión tarda semanas y quitarla también: no hacerlo si se
   piensa usar algún subdominio sin https.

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
- securityheaders.com con `https://cds-web.com.ar` (esperado: A o A+).
- ssllabs.com/ssltest con `cds-web.com.ar` (esperado: A o A+).
