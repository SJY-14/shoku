// Presentation-only functional groups. This model contains no engineering geometry.
(() => {
  const viewer = document.querySelector('#mv')
  const panel = document.querySelector('.mv-layers')
  const choices = document.querySelector('#mv-choices')
  const reset = document.querySelector('#mv-reset')
  const layers = {
    "Frame": ["8e979b", "Diagram base"],
    "Stores": ["34a596", "Ingredients"],
    "Heat": ["e87842", "Preparation"],
    "Ware": ["a0a8b5", "Serving / return"],
    "Water": ["478cbb", "Cleanup"],
    "Transfer": ["b8321e", "Concept flow"]
  }
  const orbit = viewer.getAttribute('camera-orbit')
  const fov = viewer.getAttribute('field-of-view')

  function setup() {
    viewer.classList.remove('mv-unavailable')
    panel.hidden = true
    const materials = viewer.model?.materials || []
    const entries = Object.entries(layers).map(([name, [color, label]]) => ({
      name, color, label, mat: materials.find(item => item.name === name)
    }))
    if (!entries.every(({mat}) => mat?.setAlphaMode && mat.pbrMetallicRoughness?.setBaseColorFactor)) return
    choices.replaceChildren()
    const defaults = entries.map(({name, color, label, mat}) => {
      const row = document.createElement('label')
      const box = document.createElement('input')
      const swatch = document.createElement('i')
      box.type = 'checkbox'
      box.value = name
      box.checked = true
      swatch.style.backgroundColor = '#' + color
      swatch.setAttribute('aria-hidden', 'true')
      row.append(box, swatch, label)
      choices.append(row)
      const pbr = mat.pbrMetallicRoughness
      const rgb = Array.from(pbr.baseColorFactor).slice(0, 3)
      function update() {
        mat.setAlphaMode(box.checked ? 'OPAQUE' : 'BLEND')
        pbr.setBaseColorFactor([...rgb, box.checked ? 1 : 0])
      }
      box.addEventListener('change', update)
      return () => {
        box.checked = true
        update()
      }
    })
    reset.onclick = () => {
      defaults.forEach(fn => fn())
      viewer.cameraTarget = 'auto auto auto'
      viewer.cameraOrbit = orbit
      viewer.fieldOfView = fov
      viewer.jumpCameraToGoal()
      panel.open = false
    }
    panel.hidden = false
  }
  viewer.addEventListener('load', setup)
  viewer.addEventListener('error', () => {
    panel.hidden = true
    viewer.classList.add('mv-unavailable')
    viewer.showPoster?.()
  })
  if (viewer.loaded) setup()
})()
