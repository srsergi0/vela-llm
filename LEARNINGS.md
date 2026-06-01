# WaChat — Aprendizajes SW5

## 1. Pantalla del Redmi Watch 5 (SW5)

```
Dispositivo:   Redmi Watch 5 (SW5) — rectangular
Pantalla:      432 × 514 px (físico)
designWidth:   466 (manifest.json)
Forma:         rect (NO es circle, NO es pill-shaped)
```

### Altura del viewport en unidades de diseño

**CRÍTICO**: El viewport NO mide 480×480. El alto en unidades de diseño se calcula:

```javascript
device.getInfo({
  success: function (data) {
    // data.screenWidth  = 432 (px físicos del SW5)
    // data.screenHeight = 514 (px físicos del SW5)
    var scale  = DESIGN_W / data.screenWidth  // 466 / 432 = 1.079
    var vph    = Math.floor(data.screenHeight * scale)  // 514 × 1.079 = 554
    // viewport = 466 × 554 (unidades de diseño)
  }
})
```

**Regla**: `viewportHeight = screenHeight × (designWidth / screenWidth)`.

### Distribución del espacio en SW5

| Elemento     | Altura (diseño) |
|-------------|-----------------|
| Header      | 36px            |
| Input row   | 44px            |
| Teclado     | ~192px          |
| Chat (sin kb)| 554 - 80 = 474px|
| Chat (con kb)| 554 - 272 = 282px|

---

## 2. Layout: scroll + keyboard

### REGLA DE ORO #1: NO usar alturas fijas hardcoded

```javascript
// ❌ NUNCA HAGAS ESTO — las alturas físicas varían entre dispositivos
this.scrollStyle = 'height:360px'
this.scrollStyle = 'height:80px'

// ✅ CORRECTO — calcular desde device.getInfo()
this.chatHeight = vph - HEADER_H - INPUT_ROW_H - (keyboardVisible ? KB_H : 0)
```

### REGLA DE ORO #2: Scroll necesita height explícito

Vela `scroll-y="true"` requiere un `height` en px. `flex: 1` NO funciona para scroll.
Hay que pasar el height via atributo `style` dinámico:

```html
<scroll style="height:{{chatHeight}}px" scroll-y="true" id="chat">
```

### REGLA DE ORO #3: Estructura plana con flex-shrink

```
.page (flex column, height: 100%)
  .header-bar    (flex-shrink: 0)
  .chat-scroll   (height explícito via {{chatHeight}})
  .input-row     (flex-shrink: 0)
  keyboard       (flex-shrink: 0, show="{{!hide}}")
```

- Header, input-row y keyboard llevan `flex-shrink: 0` (no se comprimen)
- Chat-scroll lleva height numérico explícito, NUNCA `flex: 1`
- El keyboard se oculta/muestra con `show` y al esconderse libera su espacio del flujo

### REGLA DE ORO #4: device.getInfo() en onInit()

Siempre iniciar con un fallback por si `getInfo()` falla o tarda:

```javascript
onInit() {
  var self = this
  device.getInfo({
    success: function (data) {
      var scale = DESIGN_W / data.screenWidth
      self.vph = Math.floor(data.screenHeight * scale)
      self.updateLayout()
    },
    fail: function () {
      self.vph = 554  // fallback SW5
      self.updateLayout()
    },
  })
}
```

---

## 3. CSS: NO usar selectores descendentes

Vela NO soporta selectores como `.msg-user .msg-text`. Hay que usar clases planas:

```css
/* ❌ NO soportado — "Selector type unsupport Descendant Selector" */
.msg-user .msg-text { background: blue; }

/* ✅ CORRECTO — clase plana */
.msg-text-user { background: blue; }
```

---

## 4. Key detectado — no requiere server

OpenRouter se accede directo via `@system.fetch` (requiere Mi Fitness conectado via Bluetooth):

```javascript
import fetch from '@system.fetch'
fetch.fetch({
  url: 'https://openrouter.ai/api/v1/chat/completions',
  method: 'POST',
  header: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY },
  data: JSON.stringify(body),
  responseType: 'text',
  success: (res) => { ... },
  fail: (data, code) => { ... }
})
```

No necesita server Bun intermedio. El API key va embebido en el RPK.

---

## 5. API key embebido — SECURITY NOTA

El API key de OpenRouter queda visible dentro del RPK. Para producción considerar:
- Rotar keys frecuentemente
- Usar un proxy si el key no debe exponerse

---

## 6. Teclado QWERTY propio (no InputMethod chino)

El componente `QwertyKeyboard.ux` es minimal:
- 3 filas QWERTY + fila bottom (shift, space, enter, symbols, delete)
- Toggle a símbolos/números con `symMode`
- Eventos: `@complete`, `@delete`, `@enter`
- Prop: `hide`, `vibratemode`
- 0 dependencias externas (sin diccionario, sin assets de imagen)
