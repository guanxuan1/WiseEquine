(function () {
  var base = '/ims'
  var roots = ['/media', '/data', '/system', '/command', '/favicon.svg', '/src/', '/@', '/node_modules/', '/assets/']

  function fix(url) {
    if (typeof url !== 'string' || url.charAt(0) !== '/' || url.charAt(1) === '/') return url
    var cut = url.search(/[?#]/)
    var path = cut === -1 ? url : url.slice(0, cut)
    var tail = cut === -1 ? '' : url.slice(cut)
    if (path === base || path.indexOf(base + '/') === 0) return url
    if (path === '/') return base + '/' + tail
    for (var i = 0; i < roots.length; i++) {
      var root = roots[i]
      if (path === root || path.indexOf(root) === 0) return base + path + tail
    }
    return url
  }

  var originalFetch = window.fetch
  if (originalFetch) {
    window.fetch = function (input, init) {
      if (typeof input === 'string') return originalFetch.call(this, fix(input), init)
      return originalFetch.call(this, input, init)
    }
  }

  var originalOpen = XMLHttpRequest.prototype.open
  XMLHttpRequest.prototype.open = function () {
    var args = Array.prototype.slice.call(arguments)
    if (typeof args[1] === 'string') args[1] = fix(args[1])
    return originalOpen.apply(this, args)
  }

  function patchSrc(ctor) {
    if (!ctor || !ctor.prototype) return
    var desc = Object.getOwnPropertyDescriptor(ctor.prototype, 'src')
    if (!desc || typeof desc.set !== 'function' || desc.configurable === false) return
    Object.defineProperty(ctor.prototype, 'src', {
      configurable: true,
      enumerable: desc.enumerable,
      get: function () {
        return desc.get ? desc.get.call(this) : undefined
      },
      set: function (value) {
        desc.set.call(this, fix(String(value)))
      },
    })
  }

  patchSrc(window.HTMLImageElement)
  patchSrc(window.HTMLMediaElement)

  var originalSetAttribute = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (name, value) {
    if ((name === 'src' || name === 'href') && typeof value === 'string' && !this.hasAttribute('data-ims-keep')) {
      value = fix(value)
    }
    return originalSetAttribute.call(this, name, value)
  }

  document.addEventListener('click', function (event) {
    var node = event.target
    if (!node || !node.closest) return
    var anchor = node.closest('a')
    if (!anchor || anchor.hasAttribute('data-ims-keep')) return
    var href = anchor.getAttribute('href')
    if (!href) return
    var next = fix(href)
    if (next === href) return
    event.preventDefault()
    window.location.assign(next)
  }, true)
})()
