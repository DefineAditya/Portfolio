#pragma once
#include <cassert>
#include <vector>

// T must support zero construction, +=, subtraction and multiplication.
// With long long, every intermediate result must fit the type.
template <class T = long long>
class AdditiveFenwick {
    int n;
    std::vector<T> bit;
public:
    explicit AdditiveFenwick(int size) : n(size), bit(size + 1, T{}) {}
    void add(int index, T delta) {
        assert(1 <= index && index <= n);
        for (int i = index; i <= n; i += i & -i) bit[i] += delta;
    }
    T prefix(int index) const {
        assert(0 <= index && index <= n);
        T result{};
        for (int i = index; i > 0; i -= i & -i) result += bit[i];
        return result;
    }
};

template <class T = long long>
class FunctionalRangeSum {
    int n;
    AdditiveFenwick<T> coefficient, correction;
    std::vector<T> g;

    void event(int position, T delta) {
        if (position == n + 1) return;
        coefficient.add(position, delta);
        correction.add(position, g[position - 1] * delta);
    }
public:
    // f[0] is unused. The dynamic array initially contains zeros.
    explicit FunctionalRangeSum(const std::vector<T>& f)
        : n(static_cast<int>(f.size()) - 1),
          coefficient(n), correction(n), g(n + 1, T{}) {
        assert(n >= 1);
        for (int i = 1; i <= n; ++i) g[i] = g[i - 1] + f[i];
    }
    // Add c * f[t] to A[t] for l <= t <= r.
    void rangeAdd(int l, int r, T c) {
        assert(1 <= l && l <= r && r <= n);
        event(l, c);
        event(r + 1, T{} - c);
    }
    T prefix(int i) const {
        assert(0 <= i && i <= n);
        return g[i] * coefficient.prefix(i) - correction.prefix(i);
    }
    T rangeSum(int l, int r) const {
        assert(1 <= l && l <= r && r <= n);
        return prefix(r) - prefix(l - 1);
    }
};
