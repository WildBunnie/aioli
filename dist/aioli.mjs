const R = Symbol("Comlink.proxy"), x = Symbol("Comlink.endpoint"), k = Symbol("Comlink.releaseProxy"), y = Symbol("Comlink.thrown"), Y = (l) => typeof l == "object" && l !== null || typeof l == "function", N = {
  canHandle: (l) => Y(l) && l[R],
  serialize(l) {
    const { port1: c, port2: b } = new MessageChannel();
    return S(l, c), [b, [b]];
  },
  deserialize(l) {
    return l.start(), I(l);
  }
}, K = {
  canHandle: (l) => Y(l) && y in l,
  serialize({ value: l }) {
    let c;
    return l instanceof Error ? c = {
      isError: !0,
      value: {
        message: l.message,
        name: l.name,
        stack: l.stack
      }
    } : c = { isError: !1, value: l }, [c, []];
  },
  deserialize(l) {
    throw l.isError ? Object.assign(new Error(l.value.message), l.value) : l.value;
  }
}, r = /* @__PURE__ */ new Map([
  ["proxy", N],
  ["throw", K]
]);
function S(l, c = self) {
  c.addEventListener("message", function b(t) {
    if (!t || !t.data)
      return;
    const { id: i, type: u, path: m } = Object.assign({ path: [] }, t.data), s = (t.data.argumentList || []).map(e);
    let Z;
    try {
      const n = m.slice(0, -1).reduce((d, W) => d[W], l), a = m.reduce((d, W) => d[W], l);
      switch (u) {
        case "GET":
          Z = a;
          break;
        case "SET":
          n[m.slice(-1)[0]] = e(t.data.value), Z = !0;
          break;
        case "APPLY":
          Z = a.apply(n, s);
          break;
        case "CONSTRUCT":
          {
            const d = new a(...s);
            Z = T(d);
          }
          break;
        case "ENDPOINT":
          {
            const { port1: d, port2: W } = new MessageChannel();
            S(l, W), Z = U(d, [d]);
          }
          break;
        case "RELEASE":
          Z = void 0;
          break;
        default:
          return;
      }
    } catch (n) {
      Z = { value: n, [y]: 0 };
    }
    Promise.resolve(Z).catch((n) => ({ value: n, [y]: 0 })).then((n) => {
      const [a, d] = o(n);
      c.postMessage(Object.assign(Object.assign({}, a), { id: i }), d), u === "RELEASE" && (c.removeEventListener("message", b), V(c));
    });
  }), c.start && c.start();
}
function C(l) {
  return l.constructor.name === "MessagePort";
}
function V(l) {
  C(l) && l.close();
}
function I(l, c) {
  return X(l, [], c);
}
function p(l) {
  if (l)
    throw new Error("Proxy has been released and is not useable");
}
function X(l, c = [], b = function() {
}) {
  let t = !1;
  const i = new Proxy(b, {
    get(u, m) {
      if (p(t), m === k)
        return () => G(l, {
          type: "RELEASE",
          path: c.map((s) => s.toString())
        }).then(() => {
          V(l), t = !0;
        });
      if (m === "then") {
        if (c.length === 0)
          return { then: () => i };
        const s = G(l, {
          type: "GET",
          path: c.map((Z) => Z.toString())
        }).then(e);
        return s.then.bind(s);
      }
      return X(l, [...c, m]);
    },
    set(u, m, s) {
      p(t);
      const [Z, n] = o(s);
      return G(l, {
        type: "SET",
        path: [...c, m].map((a) => a.toString()),
        value: Z
      }, n).then(e);
    },
    apply(u, m, s) {
      p(t);
      const Z = c[c.length - 1];
      if (Z === x)
        return G(l, {
          type: "ENDPOINT"
        }).then(e);
      if (Z === "bind")
        return X(l, c.slice(0, -1));
      const [n, a] = h(s);
      return G(l, {
        type: "APPLY",
        path: c.map((d) => d.toString()),
        argumentList: n
      }, a).then(e);
    },
    construct(u, m) {
      p(t);
      const [s, Z] = h(m);
      return G(l, {
        type: "CONSTRUCT",
        path: c.map((n) => n.toString()),
        argumentList: s
      }, Z).then(e);
    }
  });
  return i;
}
function J(l) {
  return Array.prototype.concat.apply([], l);
}
function h(l) {
  const c = l.map(o);
  return [c.map((b) => b[0]), J(c.map((b) => b[1]))];
}
const g = /* @__PURE__ */ new WeakMap();
function U(l, c) {
  return g.set(l, c), l;
}
function T(l) {
  return Object.assign(l, { [R]: !0 });
}
function o(l) {
  for (const [c, b] of r)
    if (b.canHandle(l)) {
      const [t, i] = b.serialize(l);
      return [
        {
          type: "HANDLER",
          name: c,
          value: t
        },
        i
      ];
    }
  return [
    {
      type: "RAW",
      value: l
    },
    g.get(l) || []
  ];
}
function e(l) {
  switch (l.type) {
    case "HANDLER":
      return r.get(l.name).deserialize(l.value);
    case "RAW":
      return l.value;
  }
}
function G(l, c, b) {
  return new Promise((t) => {
    const i = v();
    l.addEventListener("message", function u(m) {
      !m.data || !m.data.id || m.data.id !== i || (l.removeEventListener("message", u), t(m.data));
    }), l.start && l.start(), l.postMessage(Object.assign({ id: i }, c), b);
  });
}
function v() {
  return new Array(4).fill(0).map(() => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)).join("-");
}
const H = "KGZ1bmN0aW9uKCl7InVzZSBzdHJpY3QiO2NvbnN0ICQ9U3ltYm9sKCJDb21saW5rLnByb3h5IiksQT1TeW1ib2woIkNvbWxpbmsuZW5kcG9pbnQiKSxSPVN5bWJvbCgiQ29tbGluay5yZWxlYXNlUHJveHkiKSx3PVN5bWJvbCgiQ29tbGluay50aHJvd24iKSxGPWU9PnR5cGVvZiBlPT0ib2JqZWN0IiYmZSE9PW51bGx8fHR5cGVvZiBlPT0iZnVuY3Rpb24iLEw9e2NhbkhhbmRsZTplPT5GKGUpJiZlWyRdLHNlcmlhbGl6ZShlKXtjb25zdHtwb3J0MTpyLHBvcnQyOml9PW5ldyBNZXNzYWdlQ2hhbm5lbDtyZXR1cm4geShlLHIpLFtpLFtpXV19LGRlc2VyaWFsaXplKGUpe3JldHVybiBlLnN0YXJ0KCksQyhlKX19LE89e2NhbkhhbmRsZTplPT5GKGUpJiZ3IGluIGUsc2VyaWFsaXplKHt2YWx1ZTplfSl7bGV0IHI7cmV0dXJuIGUgaW5zdGFuY2VvZiBFcnJvcj9yPXtpc0Vycm9yOiEwLHZhbHVlOnttZXNzYWdlOmUubWVzc2FnZSxuYW1lOmUubmFtZSxzdGFjazplLnN0YWNrfX06cj17aXNFcnJvcjohMSx2YWx1ZTplfSxbcixbXV19LGRlc2VyaWFsaXplKGUpe3Rocm93IGUuaXNFcnJvcj9PYmplY3QuYXNzaWduKG5ldyBFcnJvcihlLnZhbHVlLm1lc3NhZ2UpLGUudmFsdWUpOmUudmFsdWV9fSxFPW5ldyBNYXAoW1sicHJveHkiLExdLFsidGhyb3ciLE9dXSk7ZnVuY3Rpb24geShlLHI9c2VsZil7ci5hZGRFdmVudExpc3RlbmVyKCJtZXNzYWdlIixmdW5jdGlvbiBpKHMpe2lmKCFzfHwhcy5kYXRhKXJldHVybjtjb25zdHtpZDpvLHR5cGU6dSxwYXRoOm59PU9iamVjdC5hc3NpZ24oe3BhdGg6W119LHMuZGF0YSksbD0ocy5kYXRhLmFyZ3VtZW50TGlzdHx8W10pLm1hcChtKTtsZXQgYTt0cnl7Y29uc3QgYz1uLnNsaWNlKDAsLTEpLnJlZHVjZSgoZCxwKT0+ZFtwXSxlKSxmPW4ucmVkdWNlKChkLHApPT5kW3BdLGUpO3N3aXRjaCh1KXtjYXNlIkdFVCI6YT1mO2JyZWFrO2Nhc2UiU0VUIjpjW24uc2xpY2UoLTEpWzBdXT1tKHMuZGF0YS52YWx1ZSksYT0hMDticmVhaztjYXNlIkFQUExZIjphPWYuYXBwbHkoYyxsKTticmVhaztjYXNlIkNPTlNUUlVDVCI6e2NvbnN0IGQ9bmV3IGYoLi4ubCk7YT1OKGQpfWJyZWFrO2Nhc2UiRU5EUE9JTlQiOntjb25zdHtwb3J0MTpkLHBvcnQyOnB9PW5ldyBNZXNzYWdlQ2hhbm5lbDt5KGUscCksYT1VKGQsW2RdKX1icmVhaztjYXNlIlJFTEVBU0UiOmE9dm9pZCAwO2JyZWFrO2RlZmF1bHQ6cmV0dXJufX1jYXRjaChjKXthPXt2YWx1ZTpjLFt3XTowfX1Qcm9taXNlLnJlc29sdmUoYSkuY2F0Y2goYz0+KHt2YWx1ZTpjLFt3XTowfSkpLnRoZW4oYz0+e2NvbnN0W2YsZF09UyhjKTtyLnBvc3RNZXNzYWdlKE9iamVjdC5hc3NpZ24oT2JqZWN0LmFzc2lnbih7fSxmKSx7aWQ6b30pLGQpLHU9PT0iUkVMRUFTRSImJihyLnJlbW92ZUV2ZW50TGlzdGVuZXIoIm1lc3NhZ2UiLGkpLF8ocikpfSl9KSxyLnN0YXJ0JiZyLnN0YXJ0KCl9ZnVuY3Rpb24gVChlKXtyZXR1cm4gZS5jb25zdHJ1Y3Rvci5uYW1lPT09Ik1lc3NhZ2VQb3J0In1mdW5jdGlvbiBfKGUpe1QoZSkmJmUuY2xvc2UoKX1mdW5jdGlvbiBDKGUscil7cmV0dXJuIGIoZSxbXSxyKX1mdW5jdGlvbiBoKGUpe2lmKGUpdGhyb3cgbmV3IEVycm9yKCJQcm94eSBoYXMgYmVlbiByZWxlYXNlZCBhbmQgaXMgbm90IHVzZWFibGUiKX1mdW5jdGlvbiBiKGUscj1bXSxpPWZ1bmN0aW9uKCl7fSl7bGV0IHM9ITE7Y29uc3Qgbz1uZXcgUHJveHkoaSx7Z2V0KHUsbil7aWYoaChzKSxuPT09UilyZXR1cm4oKT0+ZyhlLHt0eXBlOiJSRUxFQVNFIixwYXRoOnIubWFwKGw9PmwudG9TdHJpbmcoKSl9KS50aGVuKCgpPT57XyhlKSxzPSEwfSk7aWYobj09PSJ0aGVuIil7aWYoci5sZW5ndGg9PT0wKXJldHVybnt0aGVuOigpPT5vfTtjb25zdCBsPWcoZSx7dHlwZToiR0VUIixwYXRoOnIubWFwKGE9PmEudG9TdHJpbmcoKSl9KS50aGVuKG0pO3JldHVybiBsLnRoZW4uYmluZChsKX1yZXR1cm4gYihlLFsuLi5yLG5dKX0sc2V0KHUsbixsKXtoKHMpO2NvbnN0W2EsY109UyhsKTtyZXR1cm4gZyhlLHt0eXBlOiJTRVQiLHBhdGg6Wy4uLnIsbl0ubWFwKGY9PmYudG9TdHJpbmcoKSksdmFsdWU6YX0sYykudGhlbihtKX0sYXBwbHkodSxuLGwpe2gocyk7Y29uc3QgYT1yW3IubGVuZ3RoLTFdO2lmKGE9PT1BKXJldHVybiBnKGUse3R5cGU6IkVORFBPSU5UIn0pLnRoZW4obSk7aWYoYT09PSJiaW5kIilyZXR1cm4gYihlLHIuc2xpY2UoMCwtMSkpO2NvbnN0W2MsZl09TShsKTtyZXR1cm4gZyhlLHt0eXBlOiJBUFBMWSIscGF0aDpyLm1hcChkPT5kLnRvU3RyaW5nKCkpLGFyZ3VtZW50TGlzdDpjfSxmKS50aGVuKG0pfSxjb25zdHJ1Y3QodSxuKXtoKHMpO2NvbnN0W2wsYV09TShuKTtyZXR1cm4gZyhlLHt0eXBlOiJDT05TVFJVQ1QiLHBhdGg6ci5tYXAoYz0+Yy50b1N0cmluZygpKSxhcmd1bWVudExpc3Q6bH0sYSkudGhlbihtKX19KTtyZXR1cm4gb31mdW5jdGlvbiBEKGUpe3JldHVybiBBcnJheS5wcm90b3R5cGUuY29uY2F0LmFwcGx5KFtdLGUpfWZ1bmN0aW9uIE0oZSl7Y29uc3Qgcj1lLm1hcChTKTtyZXR1cm5bci5tYXAoaT0+aVswXSksRChyLm1hcChpPT5pWzFdKSldfWNvbnN0IFA9bmV3IFdlYWtNYXA7ZnVuY3Rpb24gVShlLHIpe3JldHVybiBQLnNldChlLHIpLGV9ZnVuY3Rpb24gTihlKXtyZXR1cm4gT2JqZWN0LmFzc2lnbihlLHtbJF06ITB9KX1mdW5jdGlvbiBTKGUpe2Zvcihjb25zdFtyLGldb2YgRSlpZihpLmNhbkhhbmRsZShlKSl7Y29uc3RbcyxvXT1pLnNlcmlhbGl6ZShlKTtyZXR1cm5be3R5cGU6IkhBTkRMRVIiLG5hbWU6cix2YWx1ZTpzfSxvXX1yZXR1cm5be3R5cGU6IlJBVyIsdmFsdWU6ZX0sUC5nZXQoZSl8fFtdXX1mdW5jdGlvbiBtKGUpe3N3aXRjaChlLnR5cGUpe2Nhc2UiSEFORExFUiI6cmV0dXJuIEUuZ2V0KGUubmFtZSkuZGVzZXJpYWxpemUoZS52YWx1ZSk7Y2FzZSJSQVciOnJldHVybiBlLnZhbHVlfX1mdW5jdGlvbiBnKGUscixpKXtyZXR1cm4gbmV3IFByb21pc2Uocz0+e2NvbnN0IG89eigpO2UuYWRkRXZlbnRMaXN0ZW5lcigibWVzc2FnZSIsZnVuY3Rpb24gdShuKXshbi5kYXRhfHwhbi5kYXRhLmlkfHxuLmRhdGEuaWQhPT1vfHwoZS5yZW1vdmVFdmVudExpc3RlbmVyKCJtZXNzYWdlIix1KSxzKG4uZGF0YSkpfSksZS5zdGFydCYmZS5zdGFydCgpLGUucG9zdE1lc3NhZ2UoT2JqZWN0LmFzc2lnbih7aWQ6b30sciksaSl9KX1mdW5jdGlvbiB6KCl7cmV0dXJuIG5ldyBBcnJheSg0KS5maWxsKDApLm1hcCgoKT0+TWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpKk51bWJlci5NQVhfU0FGRV9JTlRFR0VSKS50b1N0cmluZygxNikpLmpvaW4oIi0iKX1jb25zdCBCPWFzeW5jKCk9PldlYkFzc2VtYmx5LnZhbGlkYXRlKG5ldyBVaW50OEFycmF5KFswLDk3LDExNSwxMDksMSwwLDAsMCwxLDUsMSw5NiwwLDEsMTIzLDMsMiwxLDAsMTAsMTAsMSw4LDAsNjUsMCwyNTMsMTUsMjUzLDk4LDExXSkpLGs9ImVhZ2VyIix4PSJsYXp5IixXPXtzc3c6WyJzaW1kIl0sbWluaW1hcDI6WyJzaW1kIl19LHQ9e3Rvb2xzOltdLGNvbmZpZzp7fSxmaWxlczpbXSxiYXNlOnt9LGZzOnt9LGFzeW5jIGluaXQoKXtpZih0LnRvb2xzLmxlbmd0aD09PTApdGhyb3ciRXhwZWN0aW5nIGF0IGxlYXN0IDEgdG9vbC4iO2lmKG5ldyBTZXQodC50b29scy5tYXAocj0+YCR7ci50b29sfS8ke3IucHJvZ3JhbXx8ci50b29sfWApKS5zaXplIT09dC50b29scy5sZW5ndGgpdGhyb3ciRm91bmQgZHVwbGljYXRlIHRvb2xzOyBjYW4gb25seSBoYXZlIGVhY2ggdG9vbC9wcm9ncmFtIGNvbWJpbmF0aW9uIGF0IG1vc3Qgb25jZS4iO2lmKHQuYmFzZT10LnRvb2xzLmZpbmQocj0+ci5yZWluaXQhPT0hMCksIXQuYmFzZSl0aHJvdyJDb3VsZCBub3QgZmluZCBhIHRvb2wgd2l0aCBgcmVpbml0OiBmYWxzZWAgdG8gdXNlIGFzIHRoZSBiYXNlIG1vZHVsZS4gVG8gZml4IHRoaXMgaXNzdWUsIGluY2x1ZGUgdGhlIHRvb2wgYGJhc2UvMS4wLjBgIHdoZW4gaW5pdGlhbGl6aW5nIEFpb2xpLiI7cmV0dXJuIHQuYmFzZS5pc0Jhc2VNb2R1bGU9ITAsYXdhaXQgdGhpcy5fc2V0dXAodC5iYXNlKSxhd2FpdCB0aGlzLl9pbml0TW9kdWxlcygpLHQuX2xvZygiUmVhZHkiKSwhMH0sYXN5bmMgX2luaXRNb2R1bGVzKCl7YXdhaXQgUHJvbWlzZS5hbGwodC50b29scy5tYXAodGhpcy5fc2V0dXApKSxhd2FpdCB0aGlzLl9zZXR1cEZTKCl9LG1vdW50KGU9W10pe2NvbnN0IHI9YCR7dC5jb25maWcuZGlyU2hhcmVkfSR7dC5jb25maWcuZGlyRGF0YX1gLGk9YCR7dC5jb25maWcuZGlyU2hhcmVkfSR7dC5jb25maWcuZGlyTW91bnRlZH1gO2xldCBzPVtdLG89W10sdT1bXTshQXJyYXkuaXNBcnJheShlKSYmIShlIGluc3RhbmNlb2YgRmlsZUxpc3QpJiYoZT1bZV0pLHQuX2xvZyhgTW91bnRpbmcgJHtlLmxlbmd0aH0gZmlsZXNgKTtmb3IobGV0IG4gb2YgZSl7aWYobiBpbnN0YW5jZW9mIEZpbGV8fChuPT1udWxsP3ZvaWQgMDpuLmRhdGEpaW5zdGFuY2VvZiBCbG9iJiZuLm5hbWV8fHR5cGVvZihuPT1udWxsP3ZvaWQgMDpuLmRhdGEpPT0ic3RyaW5nIiYmbi5uYW1lKXR5cGVvZihuPT1udWxsP3ZvaWQgMDpuLmRhdGEpPT0ic3RyaW5nIiYmKG4uZGF0YT1uZXcgQmxvYihbbi5kYXRhXSx7dHlwZToidGV4dC9wbGFpbiJ9KSkscy5wdXNoKG4pO2Vsc2UgaWYobi5uYW1lJiZuLnVybClvLnB1c2gobik7ZWxzZSBpZih0eXBlb2Ygbj09InN0cmluZyImJm4uc3RhcnRzV2l0aCgiaHR0cCIpKW49e3VybDpuLG5hbWU6bi5zcGxpdCgiLy8iKS5wb3AoKS5yZXBsYWNlKC9cLy9nLCItIil9LG8ucHVzaChuKTtlbHNlIHRocm93J0Nhbm5vdCBtb3VudCBmaWxlKHMpIHNwZWNpZmllZC4gTXVzdCBiZSBhIEZpbGUsIEJsb2IsIGEgVVJMIHN0cmluZywgb3IgeyBuYW1lOiAiZmlsZS50eHQiLCBkYXRhOiAic3RyaW5nIiB9Lic7dS5wdXNoKG4ubmFtZSl9dHJ5e3QuZnMudW5tb3VudChpKX1jYXRjaHt9Zm9yKGxldCBuIG9mIG8pdC5mcy5jcmVhdGVMYXp5RmlsZShyLG4ubmFtZSxuLnVybCwhMCwhMCk7cmV0dXJuIHQuZmlsZXM9dC5maWxlcy5jb25jYXQocyksdC5iYXNlLm1vZHVsZS5GUy5tb3VudCh0LmJhc2UubW9kdWxlLldPUktFUkZTLHtmaWxlczp0LmZpbGVzLmZpbHRlcihuPT5uIGluc3RhbmNlb2YgRmlsZSksYmxvYnM6dC5maWxlcy5maWx0ZXIobj0+KG49PW51bGw/dm9pZCAwOm4uZGF0YSlpbnN0YW5jZW9mIEJsb2IpfSxpKSxzLm1hcChuPT57Y29uc3QgbD1gJHtpfS8ke24ubmFtZX1gLGE9YCR7cn0vJHtuLm5hbWV9YDt0cnl7dC5mcy51bmxpbmsoYSl9Y2F0Y2h7fXQuX2xvZyhgQ3JlYXRpbmcgc3ltbGluazogJHthfSAtLT4gJHtsfWApLHQuZnMuc3ltbGluayhsLGEpfSksdS5tYXAobj0+YCR7cn0vJHtufWApfSxhc3luYyBleGVjKGUscj1udWxsKXtpZih0Ll9sb2coYEV4ZWN1dGluZyAlYyR7ZX0lYyBhcmdzPSR7cn1gLCJjb2xvcjpkYXJrYmx1ZTsgZm9udC13ZWlnaHQ6Ym9sZCIsIiIpLCFlKXRocm93IkV4cGVjdGluZyBhIGNvbW1hbmQiO2xldCBpPWU7cj09bnVsbCYmKHI9ZS50cmltKCkuc3BsaXQoLyArLyksaT1yLnNoaWZ0KCkpO2NvbnN0IHM9dC50b29scy5maW5kKGw9Pnt2YXIgYztsZXQgYT1pO3JldHVybigoYz1sPT1udWxsP3ZvaWQgMDpsLmZlYXR1cmVzKT09bnVsbD92b2lkIDA6Yy5zaW1kKT09PSEwJiYoYT1gJHthfS1zaW1kYCksbC5wcm9ncmFtPT1hfSk7aWYocz09bnVsbCl0aHJvd2BQcm9ncmFtICR7aX0gbm90IGZvdW5kLmA7cy5zdGRvdXQ9IiIscy5zdGRlcnI9IiIscy5sb2FkaW5nPT14JiYocy5sb2FkaW5nPWssYXdhaXQgdGhpcy5faW5pdE1vZHVsZXMoKSk7Y29uc3Qgbz10LmNvbmZpZy5vdXRwdXRNb2RlLHU9ImFpb2xpLm91dHB1dCI7aWYoIVsiY2FwdHVyZSIsImRpc2NhcmQiLCJmaWxlIl0uaW5jbHVkZXMobykpdGhyb3dgSW52YWxpZCBvdXRwdXRNb2RlOiAke299YDtvIT09ImNhcHR1cmUiJiYocy5tb2R1bGUuRlMuY2xvc2Uocy5tb2R1bGUuRlMuc3RyZWFtc1sxXSkscy5tb2R1bGUuRlMuc3RyZWFtc1sxXT1zLm1vZHVsZS5GUy5vcGVuKG89PT0iZGlzY2FyZCI/Ii9kZXYvbnVsbCI6dSwidyIpKSxzLm1vZHVsZS5jYWxsTWFpbihyKTt0cnl7cy5tb2R1bGUuRlMuY2xvc2Uocy5tb2R1bGUuRlMuc3RyZWFtc1sxXSkscy5tb2R1bGUuRlMuY2xvc2Uocy5tb2R1bGUuRlMuc3RyZWFtc1syXSl9Y2F0Y2h7fXMubW9kdWxlLkZTLnN0cmVhbXNbMV09cy5tb2R1bGUuRlMub3BlbigiL2Rldi9zdGRvdXQiLCJ3Iikscy5tb2R1bGUuRlMuc3RyZWFtc1syXT1zLm1vZHVsZS5GUy5vcGVuKCIvZGV2L3N0ZGVyciIsInciKTtsZXQgbj17c3Rkb3V0OnMuc3Rkb3V0LHN0ZGVycjpzLnN0ZGVycn07cmV0dXJuIHQuY29uZmlnLnByaW50SW50ZXJsZWF2ZWQmJihuPXMuc3Rkb3V0KSxzLnJlaW5pdD09PSEwJiZhd2FpdCB0aGlzLnJlaW5pdChzLnRvb2wpLG59LGNhdChlKXtyZXR1cm4gdC5fZmlsZW9wKCJjYXQiLGUpfSxscyhlKXtyZXR1cm4gdC5fZmlsZW9wKCJscyIsZSl9LGRvd25sb2FkKGUpe3JldHVybiB0Ll9maWxlb3AoImRvd25sb2FkIixlKX0sZG93bmxvYWRCbG9iKGUpe3JldHVybiB0Ll9maWxlb3AoImRvd25sb2FkQmxvYiIsZSl9LHB3ZCgpe3JldHVybiB0LmZzLmN3ZCgpfSxjZChlKXtmb3IobGV0IHIgb2YgdC50b29scykhci5tb2R1bGV8fHIubW9kdWxlLkZTLmNoZGlyKGUpfSxta2RpcihlKXtyZXR1cm4gdC5mcy5ta2RpcihlKSwhMH0scmVhZCh7cGF0aDplLGxlbmd0aDpyLGZsYWc6aT0iciIsb2Zmc2V0OnM9MCxwb3NpdGlvbjpvPTB9KXtjb25zdCB1PXQuZnMub3BlbihlLGkpLG49bmV3IFVpbnQ4QXJyYXkocik7cmV0dXJuIHQuZnMucmVhZCh1LG4scyxyLG8pLHQuZnMuY2xvc2UodSksbn0sd3JpdGUoe3BhdGg6ZSxidWZmZXI6cixmbGFnOmk9IncrIixvZmZzZXQ6cz0wLHBvc2l0aW9uOm89MH0pe2NvbnN0IHU9dC5mcy5vcGVuKGUsaSk7dC5mcy53cml0ZSh1LHIscyxyLmxlbmd0aCxvKSx0LmZzLmNsb3NlKHUpfSxhc3luYyByZWluaXQoZSl7Y29uc3Qgcj10LnRvb2xzLmZpbmQocz0+cy50b29sPT1lKSxpPXQuYmFzZS5tb2R1bGUuRlMuY3dkKCk7T2JqZWN0LmFzc2lnbihyLHIuY29uZmlnKSxyLnJlYWR5PSExLGF3YWl0IHRoaXMuaW5pdCgpLHIuaXNCYXNlTW9kdWxlJiZ0aGlzLm1vdW50KCksdGhpcy5jZChpKX0sYXN5bmMgY2xvc2UoKXt0Ll9sb2coIkNsb3Npbmcgd29ya2VyLi4uIiksc2VsZi5jbG9zZSgpfSxfc3RkaW5UeHQ6IiIsX3N0ZGluUHRyOjAsZ2V0IHN0ZGluKCl7cmV0dXJuIHQuX3N0ZGluVHh0fSxzZXQgc3RkaW4oZT0iIil7dC5fbG9nKGBTZXR0aW5nIHN0ZGluIHRvICVjJHtlfSVjYCwiY29sb3I6ZGFya2JsdWUiLCIiKSx0Ll9zdGRpblR4dD1lLHQuX3N0ZGluUHRyPTB9LGFzeW5jIF9zZXR1cChlKXtpZihlLnJlYWR5KXJldHVybjtpZih0Ll9sb2coYFNldHRpbmcgdXAgJHtlLnRvb2x9IChiYXNlID0gJHtlLmlzQmFzZU1vZHVsZT09PSEwfSkuLi5gKSxlLmNvbmZpZz1PYmplY3QuYXNzaWduKHt9LGUpLGUudXJsUHJlZml4fHwoZS51cmxQcmVmaXg9YCR7dC5jb25maWcudXJsQ0ROfS8ke2UudG9vbH0vJHtlLnZlcnNpb259YCksZS5wcm9ncmFtfHwoZS5wcm9ncmFtPWUudG9vbCksZS5mZWF0dXJlc3x8KGUuZmVhdHVyZXM9e30sKFdbZS5wcm9ncmFtXXx8W10pLmluY2x1ZGVzKCJzaW1kIikmJihhd2FpdCBCKCk/KGUucHJvZ3JhbSs9Ii1zaW1kIixlLmZlYXR1cmVzLnNpbWQ9ITApOnQuX2xvZyhgV2ViQXNzZW1ibHkgU0lNRCBpcyBub3Qgc3VwcG9ydGVkIGluIHRoaXMgYnJvd3Nlcjsgd2lsbCBsb2FkIG5vbi1TSU1EIHZlcnNpb24gb2YgJHtlLnByb2dyYW19LmApKSksZS5pc0Jhc2VNb2R1bGUmJihlLmxvYWRpbmc9ayksZS5sb2FkaW5nPT09eCl7dC5fbG9nKGBXaWxsIGxhenktbG9hZCAke2UudG9vbH07IHNraXBwaW5nIGluaXRpYWxpemF0aW9uLmApO3JldHVybn1pZihlLnNjcmlwdFVybD9zZWxmLmltcG9ydFNjcmlwdHMoZS5zY3JpcHRVcmwpOnNlbGYuaW1wb3J0U2NyaXB0cyhgJHtlLnVybFByZWZpeH0vJHtlLnByb2dyYW19LmpzYCksZS5tb2R1bGU9YXdhaXQgTW9kdWxlKHt0aGlzUHJvZ3JhbTplLnByb2dyYW0sbG9jYXRlRmlsZTooaSxzKT0+e2lmKGUucnVudGltZUZpbGVzKXtpZighT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKGUucnVudGltZUZpbGVzLGkpKXRocm93IGUucnVudGltZUZpbGVFcnJvcj1uZXcgRXJyb3IoYFVuZGVjbGFyZWQgcnVudGltZSBmaWxlOiAke2l9YCksZS5ydW50aW1lRmlsZUVycm9yO3JldHVybiBlLnJ1bnRpbWVGaWxlc1tpXX1yZXR1cm5gJHtlLnVybFByZWZpeH0vJHtpfWB9LHN0ZGluOigpPT50Ll9zdGRpblB0cjx0LnN0ZGluLmxlbmd0aD90LnN0ZGluLmNoYXJDb2RlQXQodC5fc3RkaW5QdHIrKyk6KHQuc3RkaW49IiIsbnVsbCkscHJpbnQ6aT0+e3QuY29uZmlnLnByaW50U3RyZWFtP3Bvc3RNZXNzYWdlKHt0eXBlOiJiaW93YXNtIix2YWx1ZTp7c3Rkb3V0Oml9fSk6ZS5zdGRvdXQrPWkrYApgfSxwcmludEVycjppPT57Y29uc3Qgcz10LmNvbmZpZy5wcmludEludGVybGVhdmVkPyJzdGRvdXQiOiJzdGRlcnIiO3QuY29uZmlnLnByaW50U3RyZWFtP3Bvc3RNZXNzYWdlKHt0eXBlOiJiaW93YXNtIix2YWx1ZTp7W3NdOml9fSk6ZVtzXSs9aStgCmB9fSksZS5ydW50aW1lRmlsZUVycm9yKXRocm93IGUucnVudGltZUZpbGVFcnJvcjtjb25zdCByPWUubW9kdWxlLkZTO2UuaXNCYXNlTW9kdWxlPyh0Ll9sb2coYFNldHRpbmcgdXAgJHtlLnRvb2x9IHdpdGggYmFzZSBtb2R1bGUgZmlsZXN5c3RlbS4uLmApLHIubWtkaXIodC5jb25maWcuZGlyU2hhcmVkLDUxMSksci5ta2RpcihgJHt0LmNvbmZpZy5kaXJTaGFyZWR9LyR7dC5jb25maWcuZGlyRGF0YX1gLDUxMSksci5ta2RpcihgJHt0LmNvbmZpZy5kaXJTaGFyZWR9LyR7dC5jb25maWcuZGlyTW91bnRlZH1gLDUxMSksci5jaGRpcihgJHt0LmNvbmZpZy5kaXJTaGFyZWR9LyR7dC5jb25maWcuZGlyRGF0YX1gKSx0LmZzPXIpOih0Ll9sb2coYFNldHRpbmcgdXAgJHtlLnRvb2x9IHdpdGggZmlsZXN5c3RlbS4uLmApLHIubWtkaXIodC5jb25maWcuZGlyU2hhcmVkKSxyLm1vdW50KGUubW9kdWxlLlBST1hZRlMse3Jvb3Q6dC5jb25maWcuZGlyU2hhcmVkLGZzOnQuZnN9LHQuY29uZmlnLmRpclNoYXJlZCksci5jaGRpcih0LmZzLmN3ZCgpKSksZS5zdGRvdXQ9IiIsZS5zdGRlcnI9IiIsZS5yZWFkeT0hMH0sYXN5bmMgX3NldHVwRlMoKXtjb25zdCBlPXQuZnM7Zm9yKGxldCByIG9mIHQudG9vbHMpe2lmKCFyLnJlYWR5KWNvbnRpbnVlO2NvbnN0IGk9ci5tb2R1bGUuRlMscz1gLyR7ci50b29sfWAsbz1gJHt0LmNvbmZpZy5kaXJTaGFyZWR9JHtzfWA7IWkuYW5hbHl6ZVBhdGgocykuZXhpc3RzfHxlLmFuYWx5emVQYXRoKG8pLmV4aXN0c3x8KHQuX2xvZyhgTW91bnRpbmcgJHtzfSBvbnRvICR7dC5iYXNlLnRvb2x9IGZpbGVzeXN0ZW0gYXQgJHtvfWApLGUubWtkaXIobyksZS5tb3VudCh0LmJhc2UubW9kdWxlLlBST1hZRlMse3Jvb3Q6cyxmczppfSxvKSl9fSxfZmlsZW9wKGUscil7dC5fbG9nKGBSdW5uaW5nICR7ZX0gJHtyfWApO2NvbnN0IGk9dC5mcy5hbmFseXplUGF0aChyKTtpZighaS5leGlzdHMpcmV0dXJuIHQuX2xvZyhgRmlsZSAke3J9IG5vdCBmb3VuZC5gKSwhMTtzd2l0Y2goZSl7Y2FzZSJjYXQiOnJldHVybiB0LmZzLnJlYWRGaWxlKHIse2VuY29kaW5nOiJ1dGY4In0pO2Nhc2UibHMiOnJldHVybiB0LmZzLmlzRmlsZShpLm9iamVjdC5tb2RlKT90LmZzLnN0YXQocik6dC5mcy5yZWFkZGlyKHIpO2Nhc2UiZG93bmxvYWQiOmNvbnN0IHM9bmV3IEJsb2IoW3RoaXMuY2F0KHIpXSk7cmV0dXJuIFVSTC5jcmVhdGVPYmplY3RVUkwocyk7Y2FzZSJkb3dubG9hZEJsb2IiOmNvbnN0IG89dC5mcy5yZWFkRmlsZShyKTtyZXR1cm4gbmV3IEJsb2IoW29dKX1yZXR1cm4hMX0sX2xvZyhlKXtpZighdC5jb25maWcuZGVidWcpcmV0dXJuO2xldCByPVsuLi5hcmd1bWVudHNdO3Iuc2hpZnQoKSxjb25zb2xlLmxvZyhgJWNbV2ViV29ya2VyXSVjICR7ZX1gLCJmb250LXdlaWdodDpib2xkIiwiIiwuLi5yKX19O3kodCl9KSgpOwo=", L = typeof window < "u" && window.Blob && new Blob([atob(H)], { type: "text/javascript;charset=utf-8" });
function F() {
  const l = L && (window.URL || window.webkitURL).createObjectURL(L);
  try {
    return l ? new Worker(l) : new Worker("data:application/javascript;base64," + H);
  } finally {
    l && (window.URL || window.webkitURL).revokeObjectURL(l);
  }
}
const z = "https://biowasm.com/cdn/v3", f = "https://stg.biowasm.com/cdn/v3", w = {
  urlCDN: z,
  urlCDNStg: f,
  dirShared: "/shared",
  dirMounted: "/mnt",
  dirData: "/data",
  printInterleaved: !0,
  printStream: !1,
  outputMode: "capture",
  callback: null,
  debug: !1,
  env: "prd"
};
class B {
  constructor(c, b = {}) {
    if (c == null)
      throw "Expecting array of tools as input to Aioli constructor.";
    return Array.isArray(c) || (c = [c]), b = Object.assign({}, w, b), c = c.map(this._parseTool), b.env === "stg" && (b.urlCDN = b.urlCDNStg), this.tools = c, this.config = b, this.config.callback != null && (this.callback = this.config.callback), delete this.config.callback, this.init();
  }
  async init() {
    const c = new F();
    this.callback && (c.onmessage = (t) => {
      t.data.type === "biowasm" && this.callback(t.data.value);
    });
    const b = I(c);
    return b.tools = this.tools, b.config = this.config, await b.init(), b;
  }
  _parseTool(c) {
    if (typeof c != "string")
      return c;
    const b = c.split("/");
    if (b.length != 2 && b.length != 3)
      throw "Expecting '<tool>/<version>' or '<tool>/<program>/<version>'";
    return {
      tool: b[0],
      program: b.length == 3 ? b[1] : b[0],
      version: b[b.length - 1]
    };
  }
}
export {
  B as default
};
