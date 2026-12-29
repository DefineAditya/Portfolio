#pragma once
#include <cassert>
#include <cstdint>
#include <vector>

class XorFenwick {
    int n;
    std::vector<std::uint64_t> bit;
public:
    explicit XorFenwick(int size) : n(size), bit(size + 1, 0) {}
    void toggle(int index, std::uint64_t value) {
        assert(1 <= index && index <= n);
        for (int i = index; i <= n; i += i & -i) bit[i] ^= value;
    }
    std::uint64_t prefix(int index) const {
        assert(0 <= index && index <= n);
        std::uint64_t result = 0;
        for (int i = index; i > 0; i -= i & -i) result ^= bit[i];
        return result;
    }
};

class FunctionalRangeXor {
    int n;
    XorFenwick coefficient, correction;
    std::vector<std::uint64_t> g;
    void event(int j, std::uint64_t x) {
        if (j == n + 1) return;
        coefficient.toggle(j, x);
        correction.toggle(j, g[j - 1] & x);
    }
public:
    // f[0] is unused. Values are fixed-width unsigned masks.
    explicit FunctionalRangeXor(const std::vector<std::uint64_t>& f)
        : n(static_cast<int>(f.size()) - 1),
          coefficient(n), correction(n), g(n + 1, 0) {
        assert(n >= 1);
        for (int i = 1; i <= n; ++i) g[i] = g[i - 1] ^ f[i];
    }
    // A[t] ^= (x & f[t]) for l <= t <= r.
    void rangeToggle(int l, int r, std::uint64_t x) {
        assert(1 <= l && l <= r && r <= n);
        event(l, x);
        event(r + 1, x);
    }
    std::uint64_t prefix(int i) const {
        assert(0 <= i && i <= n);
        return (g[i] & coefficient.prefix(i)) ^ correction.prefix(i);
    }
    std::uint64_t rangeXor(int l, int r) const {
        assert(1 <= l && l <= r && r <= n);
        return prefix(r) ^ prefix(l - 1);
    }
};
