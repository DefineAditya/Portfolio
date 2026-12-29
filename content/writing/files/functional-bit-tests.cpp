#include "weighted-range-bit.hpp"
#include "weighted-range-xor.hpp"
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <random>
#include <vector>

using i64 = long long;
std::mt19937_64 randomEngine(0xF311B17ULL);
int pick(int low, int high) { return low + static_cast<int>(randomEngine() % (high - low + 1)); }
i64 arithmeticChecks=0, apChecks=0, combinedChecks=0, fibonacciChecks=0, identityChecks=0, xorChecks=0, linearChecks=0;

struct Mod {
    static constexpr i64 modulus=1000000009LL;
    i64 value;
    Mod(i64 x=0) : value((x % modulus + modulus) % modulus) {}
    Mod& operator+=(Mod b) { value += b.value; if(value>=modulus)value-=modulus; return *this; }
    friend Mod operator+(Mod a, Mod b) { return a+=b; }
    friend Mod operator-(Mod a, Mod b) { return Mod(a.value-b.value); }
    friend Mod operator*(Mod a, Mod b) { return Mod(a.value*b.value); }
    friend bool operator==(Mod a, Mod b) { return a.value==b.value; }
};

template<class T> T slowSum(const std::vector<T>& a,int l,int r) {
    T result{};for(int i=l;i<=r;++i)result+=a[i];return result;
}

void fixedFunctions() {
    for(int n=1;n<=28;++n)for(int family=0;family<6;++family){
        std::vector<i64> f(n+1,0),a(n+1,0),fib(n+2,0);fib[1]=1;
        for(int i=2;i<=n+1;++i)fib[i]=fib[i-1]+fib[i-2];
        for(int i=1;i<=n;++i)f[i]=family==0?1:family==1?i:family==2?i*i:family==3?i*i*i:family==4?fib[i]:pick(-9,9);
        FunctionalRangeSum<i64> tree(f);
        assert(tree.prefix(0)==0);
        for(int operation=0;operation<250;++operation){
            int l=pick(1,n),r=pick(l,n);i64 c=pick(-4,4);
            if(operation%3!=2){tree.rangeAdd(l,r,c);for(int t=l;t<=r;++t)a[t]+=c*f[t];}
            int i=pick(0,n);assert(tree.prefix(i)==slowSum(a,1,i));++arithmeticChecks;
            l=pick(1,n);r=pick(l,n);assert(tree.rangeSum(l,r)==slowSum(a,l,r));++arithmeticChecks;
        }
    }
}

void arithmeticProgressions() {
    for(int n=1;n<=32;++n){
        std::vector<i64> one(n+1,1),index(n+1),a(n+1,0);one[0]=0;
        for(int i=1;i<=n;++i)index[i]=i;
        FunctionalRangeSum<i64> constant(one),linear(index);
        for(int step=0;step<250;++step){
            int l=pick(1,n),r=pick(l,n);i64 c=pick(-5,5),d=pick(-4,4);
            constant.rangeAdd(l,r,c-l*d);linear.rangeAdd(l,r,d);
            for(int t=l;t<=r;++t)a[t]+=c+(t-l)*d;
            l=pick(1,n);r=pick(l,n);
            assert(constant.rangeSum(l,r)+linear.rangeSum(l,r)==slowSum(a,l,r));++apChecks;
        }
    }
}

void combinedCorrections() {
    for(int n=1;n<=28;++n){
        std::vector<std::vector<i64>> f(3,std::vector<i64>(n+1)),g=f;
        for(int i=1;i<=n;++i){f[0][i]=1;f[1][i]=i;f[2][i]=i*i;for(int s=0;s<3;++s)g[s][i]=g[s][i-1]+f[s][i];}
        std::vector<FunctionalRangeSum<i64>> independent;
        std::vector<AdditiveFenwick<i64>> coefficient;
        for(int s=0;s<3;++s){independent.emplace_back(f[s]);coefficient.emplace_back(n);}
        AdditiveFenwick<i64> correction(n);
        auto event=[&](int j,const std::vector<i64>& c,int sign){if(j>n)return;i64 weighted=0;for(int s=0;s<3;++s){coefficient[s].add(j,sign*c[s]);weighted+=g[s][j-1]*sign*c[s];}correction.add(j,weighted);};
        auto prefix=[&](int i){i64 answer=0;for(int s=0;s<3;++s)answer+=g[s][i]*coefficient[s].prefix(i);return answer-correction.prefix(i);};
        for(int step=0;step<250;++step){
            int l=pick(1,n),r=pick(l,n);std::vector<i64> c={pick(-5,5),pick(-5,5),pick(-5,5)};
            for(int s=0;s<3;++s)independent[s].rangeAdd(l,r,c[s]);event(l,c,1);event(r+1,c,-1);
            int i=pick(0,n);i64 expected=0;for(auto& tree:independent)expected+=tree.prefix(i);
            assert(prefix(i)==expected);++combinedChecks;
        }
    }
}

void shiftedFibonacci() {
    for(int n : {1,2,8,32,80,257}){
        std::vector<Mod> fib(n+5),first(n+1),second(n+1),a(n+1),base(n+1),basePrefix(n+1);fib[1]=1;
        for(int i=2;i<n+5;++i)fib[i]=fib[i-1]+fib[i-2];
        for(int i=1;i<=n;++i){first[i]=fib[i+1];second[i]=fib[i+2];base[i]=Mod(pick(0,1000000));a[i]=base[i];basePrefix[i]=basePrefix[i-1]+base[i];}
        for(int l=1;l<=n;++l)for(int t=l;t<=n;++t){Mod alpha=(l%2?Mod{}-fib[l+1]:fib[l+1]),beta=(l%2?fib[l]:Mod{}-fib[l]);assert(alpha*fib[t+1]+beta*fib[t+2]==fib[t-l+1]);++identityChecks;}
        FunctionalRangeSum<Mod> b1(first),b2(second);
        for(int step=0;step<400;++step){
            int l=pick(1,n),r=pick(l,n);Mod scale(pick(-3,3));
            Mod alpha=(l%2?Mod{}-fib[l+1]:fib[l+1])*scale,beta=(l%2?fib[l]:Mod{}-fib[l])*scale;
            b1.rangeAdd(l,r,alpha);b2.rangeAdd(l,r,beta);
            for(int t=l;t<=r;++t)a[t]+=scale*fib[t-l+1];
            l=pick(1,n);r=pick(l,n);
            Mod actual=basePrefix[r]-basePrefix[l-1]+b1.rangeSum(l,r)+b2.rangeSum(l,r);
            assert(actual==slowSum(a,l,r));++fibonacciChecks;
        }
    }
}

std::uint64_t slowXor(const std::vector<std::uint64_t>& a,int l,int r) {
    std::uint64_t answer=0;for(int i=l;i<=r;++i)answer^=a[i];return answer;
}
void xorFunctions() {
    for(int n=1;n<=40;++n){
        std::vector<std::uint64_t> f(n+1),a(n+1,0),ordinary(n+1,0);
        for(int t=1;t<=n;++t)f[t]=randomEngine();
        FunctionalRangeXor weighted(f);XorFenwick even(n),odd(n);
        auto event=[&](int j,std::uint64_t x){if(j<=n)(j%2?odd:even).toggle(j,x);};
        auto prefix=[&](int i){return (i%2?odd:even).prefix(i);};
        for(int step=0;step<250;++step){
            int l=pick(1,n),r=pick(l,n);std::uint64_t x=randomEngine();
            weighted.rangeToggle(l,r,x);event(l,x);event(r+1,x);
            for(int t=l;t<=r;++t){a[t]^=x&f[t];ordinary[t]^=x;}
            l=pick(1,n);r=pick(l,n);
            assert(weighted.rangeXor(l,r)==slowXor(a,l,r));
            assert((prefix(r)^prefix(l-1))==slowXor(ordinary,l,r));xorChecks+=2;
        }
    }
}

void xorLinearTransforms() {
    auto apply=[](std::uint64_t mask,std::uint64_t x){std::uint64_t out=0;for(int k=0;k<64;++k)if((mask>>k)&1ULL)out^=x<<k;return out;};
    for(int n=1;n<=40;++n){
        std::vector<std::uint64_t> h(n+1,0),a(n+1,0);for(int t=1;t<=n;++t)h[t]=h[t-1]^(1ULL<<(t%64));
        XorFenwick coefficient(n),correction(n);
        auto event=[&](int j,std::uint64_t x){if(j<=n){coefficient.toggle(j,x);correction.toggle(j,apply(h[j-1],x));}};
        auto prefix=[&](int i){return apply(h[i],coefficient.prefix(i))^correction.prefix(i);};
        for(int step=0;step<250;++step){
            int l=pick(1,n),r=pick(l,n);std::uint64_t x=randomEngine();event(l,x);event(r+1,x);
            for(int t=l;t<=r;++t)a[t]^=x<<(t%64);
            l=pick(1,n);r=pick(l,n);assert((prefix(r)^prefix(l-1))==slowXor(a,l,r));++linearChecks;
        }
    }
    assert(3*(1^2)!=((3*1)^(3*2)));
}

int main() {
    fixedFunctions();arithmeticProgressions();combinedCorrections();shiftedFibonacci();xorFunctions();xorLinearTransforms();
    std::cout << "{\"arithmetic_checks\":" << arithmeticChecks << ",\"ap_checks\":" << apChecks
              << ",\"combined_checks\":" << combinedChecks << ",\"fibonacci_mod_checks\":" << fibonacciChecks
              << ",\"fibonacci_identity_checks\":" << identityChecks << ",\"xor_checks\":" << xorChecks
              << ",\"xor_linear_checks\":" << linearChecks << "}\n";
}
