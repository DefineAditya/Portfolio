I started noticing this while learning range updates with Fenwick trees. Constant additions had one formula. Arithmetic progressions seemed to need a different one. Then a Fibonacci update led me to a formula with almost the same shape again.

That was the part I wanted to understand. Why did replacing an ordinary prefix sum with a triangular number, or with a Fibonacci prefix sum, keep producing the same two-tree construction?

In my notes, I called the idea **“Diff BIT Range Sum Generalization Theory.”** The name was a way to keep track of what I was seeing. A more useful description is a **functional difference BIT**: use difference arrays to maintain coefficients, and use a fixed function’s prefix sums to decide the second tree’s weights.

The connection is to weighted prefix sums, reversing the order of summation, and summation by parts. Once I wrote the indices carefully, the constant, polynomial, and Fibonacci cases stopped looking like unrelated tricks. XOR fits too, but only after changing the algebra rather than just changing the symbols in the code.

This is the complete derivation I wanted to keep for myself.

## The question I was actually asking

Suppose a query adds a known shape over a range. The shape might be constant, grow linearly, or follow a recurrence. I want both the update and a later range-sum query to be fast.

The important question is whether I can separate **what depends on the update** from **what depends on the current position**.

For one fixed function $f$, consider updates of the form

$$
A[t] \mathrel{+}= c\,f(t) \qquad (l\le t\le r).
$$

Here $l$, $r$, and $c$ can change with every query. The function $f(t)$ is fixed across queries. This distinction is what makes the construction possible.

I use the following conventions throughout:

| Symbol | Meaning |
| --- | --- |
| $t$ | A position in the array |
| $j$ | The position of a difference event |
| $i$ | The endpoint of a prefix query |
| $[l,r]$ | An inclusive update or query interval |
| $d[j]$ | A change to the active coefficient at position $j$ |
| $G(i)$ | The fixed prefix sum $\sum_{t=1}^{i}f(t)$ |
| $P(i)$ | The dynamic prefix sum $\sum_{t=1}^{i}A[t]$ |

All arrays are one-indexed. Empty prefixes have value zero: $G(0)=P(0)=0$. I first derive the contribution of updates to an initially zero array; a nonzero initial array is handled separately below.

## Starting with the familiar constant update

For an ordinary range addition, the update is active from $l$ through $r$. A coefficient difference array records its beginning and end:

$$
d[l]\mathrel{+}=c,\qquad d[r+1]\mathrel{-}=c.
$$

The value at a position is the accumulated coefficient:

$$
A[t]=\sum_{j=1}^{t}d[j].
$$

If all I need is a point query, one BIT storing $d$ is enough. A range sum asks for another accumulation, though:

$$
P(i)=\sum_{t=1}^{i}\sum_{j=1}^{t}d[j].
$$

An event at $j$ appears in positions $j,j+1,\ldots,i$. That is $i-j+1$ appearances. Therefore

$$
P(i)=\sum_{j=1}^{i}(i-j+1)d[j]
=i\sum_{j=1}^{i}d[j]-\sum_{j=1}^{i}(j-1)d[j].
$$

This gives the usual two-BIT formula. One tree stores the logical point values $d[j]$; the other stores $(j-1)d[j]$. Their prefix queries recover the two sums above.

I say **logical point values** deliberately. A Fenwick tree’s internal cells contain partial aggregates; its internal `bit[j]` is not necessarily the logical value at $j$.

The standard construction is also described in [CP-Algorithms’ range-update/range-query section](https://cp-algorithms.com/data_structures/fenwick.html#3-range-update-and-range-query). What interested me was the role of the weight $j-1$. It was accounting for the part of a contribution that lies before the event starts.

## Putting a fixed function in front

Now let each active coefficient multiply a fixed position-dependent function:

$$
D(t)=\sum_{j=1}^{t}d[j],\qquad A[t]=f(t)D(t).
$$

For example, if $f(t)=t$, the active coefficient contributes proportionally to the current index. If $f(t)=F_t$, it contributes proportionally to a global Fibonacci sequence.

The coefficient difference events stay exactly the same. Adding $c f(t)$ on $[l,r]$ activates coefficient $c$ at $l$ and removes it at $r+1$.

Define the fixed prefix sum

$$
G(i)=\sum_{t=1}^{i}f(t).
$$

The formula I was looking for is

$$
\boxed{P(i)=G(i)B_1.\operatorname{sum}(i)-B_2.\operatorname{sum}(i)}
$$

where the trees logically store

$$
B_1[j]=d[j],\qquad B_2[j]=G(j-1)d[j].
$$

The fixed function has changed. The structure has not: keep the coefficient and keep the contribution that must be subtracted because an event begins at $j$, rather than at the start of the array.

## Deriving it by following one event

The cleanest way for me to see the result is to ask what a single event contributes.

An event of size $d[j]$ affects every position from $j$ onward. Within a prefix ending at $i$, its contribution is

$$
d[j]\bigl(f(j)+f(j+1)+\cdots+f(i)\bigr)
=d[j]\bigl(G(i)-G(j-1)\bigr).
$$

Now add the contributions of every event at or before $i$:

$$
\begin{aligned}
P(i)
&=\sum_{j=1}^{i}d[j]\bigl(G(i)-G(j-1)\bigr)\\
&=G(i)\sum_{j=1}^{i}d[j]-\sum_{j=1}^{i}G(j-1)d[j].
\end{aligned}
$$

The first factor $G(i)$ is independent of $j$, so it comes outside the sum. The two remaining sums are exactly what the two trees return.

The same proof can be written by reversing a triangular double sum:

$$
\begin{aligned}
P(i)
&=\sum_{t=1}^{i}f(t)\sum_{j=1}^{t}d[j]\\
&=\sum_{j=1}^{i}d[j]\sum_{t=j}^{i}f(t)\\
&=G(i)\sum_{j=1}^{i}d[j]-\sum_{j=1}^{i}G(j-1)d[j].
\end{aligned}
$$

These are finite sums, so changing their order needs no convergence assumption. I am just counting the same pairs $(j,t)$ satisfying $1\le j\le t\le i$ in a different order.

This is the point where the pattern became convincing to me. The correction weight is not something to guess separately for every sequence. It is always the prefix of the fixed function immediately before the event.

The identity is a close relative of [summation by parts](https://dlmf.nist.gov/2.10#E9), the discrete analogue of integration by parts. The event-contribution argument above is enough to derive the version needed here.

## Turning the identity into updates and queries

For an event at position $j$ with coefficient change $v$, perform

```text
B1.add(j, v)
B2.add(j, G(j - 1) * v)
```

For a range update, apply two events:

```text
event(l, c)
event(r + 1, -c)
```

For a prefix query, use the boxed identity. For an arbitrary interval, subtract prefixes:

$$
\operatorname{rangeSum}(l,r)=P(r)-P(l-1).
$$

If $r=n$, the event at $n+1$ lies outside every possible query. An implementation whose trees have size $n$ can skip it. An implementation with a sentinel slot can store it instead. What must not happen is accidentally dropping a necessary event when $r<n$.

If the original array is $A_0$, store its static prefix sums $P_0$. The answer becomes

$$
\operatorname{answer}(l,r)=P_0(r)-P_0(l-1)+P(r)-P(l-1).
$$

The functional BIT maintains the changes, not the initial contents. It does not need to insert every initial element through a range update.

### A small example that checks the right endpoint

Take $f(t)=t$ and add $3t$ on $[2,4]$. The changed values are $6,9,12$, so the update contributes $27$ in total.

The events are $d[2]=3$ and $d[5]=-3$. Since $G(i)=i(i+1)/2$, the second tree’s event values are $3$ at position $2$ and $-30$ at position $5$.

| Prefix endpoint $i$ | $G(i)$ | $B_1.sum(i)$ | $B_2.sum(i)$ | $P(i)$ |
| --- | --- | --- | --- | --- |
| $1$ | $1$ | $0$ | $0$ | $0$ |
| $2$ | $3$ | $3$ | $3$ | $6$ |
| $4$ | $10$ | $3$ | $3$ | $27$ |
| $5$ | $15$ | $0$ | $-27$ | $27$ |

The last row is important. Removing the coefficient at $r+1$ stops the update from changing later **array elements**. It does not erase the sum of the elements already changed. The correction tree preserves that accumulated total.

<!-- interactive:functional-bit -->

## What I meant by static and dynamic differences

In my original notes I called the constant case “static diff” and the index-dependent case “dynamic diff.” Those labels helped me notice a distinction, but the equations need to say exactly where the index belongs.

These expressions are different:

$$
t\sum_{j\le t}d[j]\qquad\text{and}\qquad\sum_{j\le t}j\,d[j].
$$

In the first expression, every active event is multiplied by the **current position** $t$. That fits $f(t)=t$.

In the second expression, an event’s weight is fixed at its own position $j$. If $d[1]=1$ and all other events are zero, the first expression is $t$, while the second is always $1$.

For the second model, I can define a new difference sequence $e[j]=j d[j]$ and use the constant-function formula on $e$. That gives

$$
P(i)=i\sum_{j\le i}j d[j]-\sum_{j\le i}(j-1)j d[j].
$$

It is not the triangular-number formula. This was the notation issue I most needed to fix before treating the observation as a general rule.

## Arithmetic progressions are two fixed functions

Suppose an update adds an arithmetic progression beginning at $l$:

$$
A[t]\mathrel{+}=c+(t-l)d\qquad(l\le t\le r).
$$

Rewrite the update in terms of the global index:

$$
c+(t-l)d=(c-ld)\cdot1+d\cdot t.
$$

The update-dependent coefficients are $c-ld$ and $d$. The fixed functions are $1$ and $t$.

For $f_0(t)=1$, use $G_0(i)=i$. For $f_1(t)=t$, use $G_1(i)=i(i+1)/2$. Maintain the two contributions independently and add their answers.

For [CSES Polynomial Queries](https://cses.fi/problemset/task/1736/), the update adds $1,2,3,\ldots$ starting at the left endpoint. At position $t$, that is

$$
t-l+1=(1-l)\cdot1+1\cdot t.
$$

So each update is a constant-component update with coefficient $1-l$, plus a linear-component update with coefficient $1$. The same identity handles both.

For example, on $[3,6]$ the expression $t-2$ produces $1,2,3,4$. Splitting it into $(-2)\cdot1+t$ changes no values; it only changes how I store the update.

There is nothing special about the progression beginning with $1$. The decomposition also handles a negative common difference, negative first term, or overlapping updates, provided the arithmetic type can represent all intermediate results.

## A small fixed basis is the real requirement

The same argument works when an update can be written as

$$
A[t]\mathrel{+}=\sum_{s=1}^{k}c_s f_s(t).
$$

Each $c_s$ can depend on the query. The functions $f_s$ must be fixed. Define

$$
G_s(i)=\sum_{t=1}^{i}f_s(t).
$$

Then

$$
P(i)=\sum_{s=1}^{k}\left(G_s(i)B_{s,1}.\operatorname{sum}(i)-B_{s,2}.\operatorname{sum}(i)\right).
$$

The direct construction uses two BITs per function. With $k$ fixed functions, preprocessing their prefixes costs $O(kn)$, each update or query costs $O(k\log n)$, and storage costs $O(kn)$.

This is useful when $k$ is small. Calling an arbitrary update a sum of $n$ basis functions would be formally possible, but it would lose the reason for using the technique.

### The correction trees can be combined

Two trees per function are sufficient; they are not always necessary. Every correction term is queried at the same prefix and then added to the same answer.

For the vector of coefficient events $d_s[j]$, define one combined correction sequence

$$
w[j]=\sum_{s=1}^{k}G_s(j-1)d_s[j].
$$

Keep one coefficient BIT $C_s$ for each function, plus a single BIT $W$ for $w$. The prefix becomes

$$
P(i)=\sum_{s=1}^{k}G_s(i)C_s.\operatorname{sum}(i)-W.\operatorname{sum}(i).
$$

At an event, update each affected coefficient tree and add the sum of its weighted corrections to $W$. This gives a construction with **$k+1$ BITs**. It is a useful storage reduction, not a claim that $k+1$ is the minimum for every special case.

In particular, a general arithmetic progression can use three trees this way instead of four. The independent two-tree-per-function version is often easier to derive and debug first.

## Polynomial updates follow from expansion

A quadratic update is a combination of the fixed functions $1,t,t^2$. More generally, expand any fixed-degree polynomial expressed relative to the left endpoint into powers of the global position.

For example,

$$
(t-l)^2=t^2-2lt+l^2.
$$

The powers of $t$ are fixed basis functions. The quantities involving $l$ become update coefficients.

Some useful fixed prefixes are:

| Fixed function $f(t)$ | Prefix $G(i)$ |
| --- | --- |
| $1$ | $i$ |
| $t$ | $i(i+1)/2$ |
| $t^2$ | $i(i+1)(2i+1)/6$ |
| $t^3$ | $[i(i+1)/2]^2$ |
| $2^t$ | $2^{i+1}-2$ |
| $F_t$ | $F_{i+2}-1$ |
| Any fixed sequence | Its precomputed prefix array |

For degree $p$, the obvious basis has $p+1$ functions. The independent construction uses $2(p+1)$ BITs; the combined-correction construction uses $p+2$. These are upper bounds for this method.

The last row matters as much as the closed forms. A function does not need a neat symbolic antiderivative. If its values are fixed, I can compute its prefix array once in linear time.

For modular arithmetic, a printed division by $2$ or $6$ is not automatically a legal modular inverse. Precomputing prefixes avoids that issue. Likewise, a shifted geometric progression needs care: rewriting $q^{t-l}$ as an update coefficient times $q^t$ requires a domain where the needed inverse exists, or a different representation.

## Why the Fibonacci case has the same shape

I use $F_0=0$, $F_1=1$, and $F_{u+2}=F_{u+1}+F_u$.

Start with a **global** Fibonacci weight, $f(t)=F_t$. Its prefix is

$$
G(i)=\sum_{t=1}^{i}F_t=F_{i+2}-1.
$$

So the usual formula becomes

$$
P(i)=(F_{i+2}-1)B_1.\operatorname{sum}(i)-B_2.\operatorname{sum}(i),
$$

with logical correction values

$$
B_2[j]=(F_{j+1}-1)d[j].
$$

That handles adding a coefficient times the global value $F_t$ over a range. A progression that **restarts at the left endpoint** is a different expression, so there is one more step.

### Separating a shifted Fibonacci progression

For an update that adds $F_{t-l+1}$, the identity I need is

$$
F_{t-l+1}=(-1)^l\left(F_{t+1}F_{l+1}-F_{t+2}F_l\right).
$$

Equivalently,

$$
F_{t-l+1}=\alpha_l F_{t+1}+\beta_l F_{t+2},
$$

where

$$
\alpha_l=(-1)^lF_{l+1},\qquad \beta_l=(-1)^{l+1}F_l.
$$

This is exactly the separation I was looking for. The coefficients depend only on the update’s left boundary; the two Fibonacci sequences depend only on the global position.

There is a quick way to justify the identity without treating it as magic. For a fixed $l$, call the right-hand side $Q_t$. It satisfies the Fibonacci recurrence in $t$, because both of its component sequences do. Cassini’s identity gives $Q_l=1$ and $Q_{l+1}=1$. These are the first two values of $F_{t-l+1}$, so the recurrence makes the sequences equal for every $t\ge l$.

For $l=3$, the coefficients are $\alpha_3=-3$ and $\beta_3=2$. The update is

$$
-3F_{t+1}+2F_{t+2}.
$$

At $t=3,4,5,6$, this produces $1,1,2,3$. The negative coefficient is necessary even though the resulting update values are positive.

### The indexing detail I had to make explicit

The prefix depends on which shifted sequence is the basis:

| Basis function | Its prefix from $t=1$ through $i$ | Correction multiplier at event $j$ |
| --- | --- | --- |
| $F_t$ | $F_{i+2}-1$ | $F_{j+1}-1$ |
| $F_{t+1}$ | $F_{i+3}-2$ | $F_{j+2}-2$ |
| $F_{t+2}$ | $F_{i+4}-3$ | $F_{j+3}-3$ |

The shifted decomposition above uses the **second and third rows**. Mixing the first row’s prefix with the second row’s basis gives an off-by-one error.

One useful check is $i=0$: each normalized prefix in this table is zero. Another is the smallest update, $l=r$, where the shifted sequence must add exactly $F_1=1$.

The related problem [Codeforces 446C, DZY Loves Fibonacci Numbers](https://codeforces.com/problemset/problem/446/C), uses this shifted update family and arithmetic modulo $10^9+9$. Under a modulus, normalize negative coefficients and subtraction. Over ordinary integers, Fibonacci values and products quickly exceed fixed-width types; a small example that fits `long long` is not a general integer implementation for arbitrarily large $n$.

### Constants in the antiderivative cancel

It is also possible to use $H(i)=G(i)+K$ instead of $G(i)$, provided I use the same choice in both the query and the stored correction:

$$
\begin{aligned}
H(i)\sum d[j]-\sum H(j-1)d[j]
&=(G(i)+K)\sum d[j]-\sum(G(j-1)+K)d[j]\\
&=G(i)\sum d[j]-\sum G(j-1)d[j].
\end{aligned}
$$

Only differences of the antiderivative matter. Omitting a constant consistently can be valid. Omitting it in just one of the two places is not.

## A reusable C++ implementation

This implementation maintains one fixed basis function. The dynamic array starts at zero. It precomputes the basis prefix once and stores the two event aggregates.

The type `T` needs zero construction, addition, subtraction, and multiplication. With `long long`, **every intermediate value must fit**, including the products stored in the correction tree. For a modular problem, `T` can be a modular-number type with normalized subtraction.

<!-- include:weighted-range-bit.hpp -->

For the earlier example, the basis is the global index:

```cpp
std::vector<long long> f = {0, 1, 2, 3, 4, 5};
FunctionalRangeSum<long long> updates(f);
updates.rangeAdd(2, 4, 3);
assert(updates.prefix(4) == 27);
assert(updates.prefix(5) == 27);
assert(updates.rangeSum(3, 4) == 21);
```

For an AP, create one instance with basis $1$ and another with basis $t$. For each update, send the corresponding coefficient to each instance and add their query results. This direct version makes the decomposition visible; the $k+1$-tree optimization can be applied afterwards.

The API deliberately rejects index zero for an event. A Fenwick update loop using `i += i & -i` would never advance from zero. Prefix queries at zero, on the other hand, are valid and return the empty sum.

[Download the arithmetic header](/writing/files/weighted-range-bit.hpp).

## What changes for XOR

My next question was whether the same pattern could handle XOR. The important distinction is between **XOR queries** and **arithmetic-sum queries**.

For ordinary range XOR, the endpoint events are

$$
d[l]\mathrel{\oplus}=x,\qquad d[r+1]\mathrel{\oplus}=x.
$$

Both use the same mask because $x\oplus x=0$. In a prefix ending at $i$, an event at $j$ appears $i-j+1$ times. Even repetitions cancel, leaving

$$
P_{\oplus}(i)=\bigoplus_{\substack{1\le j\le i\\j\equiv i\pmod 2}}d[j].
$$

So two XOR BITs, one for each index parity, are enough. Query the tree matching $i$'s parity; an interval answer is $P_{\oplus}(r)\oplus P_{\oplus}(l-1)$.

The related problem I had in mind is [Codeforces 341D: Iahub and Xors](https://codeforces.com/problemset/problem/341/D). It asks for rectangle XOR updates and rectangle XOR queries on a matrix: a two-dimensional setting for the parity idea above.

### Keeping the weighted version

Ordinary multiplication does not distribute over XOR, but bitwise AND does:

$$
a\mathbin{\&}(b\oplus c)=(a\mathbin{\&}b)\oplus(a\mathbin{\&}c).
$$

For fixed-width unsigned masks, let

$$
A[t]=f(t)\mathbin{\&}\left(\bigoplus_{j=1}^{t}d[j]\right),\qquad M(i)=\bigoplus_{t=1}^{i}f(t).
$$

The update XORs each $A[t]$ with $x\mathbin{\&}f(t)$ on $[l,r]$. Following one event gives its prefix contribution as $d[j]\mathbin{\&}(M(i)\oplus M(j-1))$. Distributing AND across XOR gives

$$
\boxed{P_{\oplus}(i)=\left(M(i)\mathbin{\&}B_1.\operatorname{xor}(i)\right)\oplus B_2.\operatorname{xor}(i)}.
$$

The trees logically store $d[j]$ and $M(j-1)\mathbin{\&}d[j]$. Their aggregates are XOR, and the same event mask closes the interval at $r+1$.

For example, with $f(t)=t$ and mask $3$ on $[2,5]$, the changed values are $2,3,0,1$. At prefix $4$, $M(4)=4$, the coefficient aggregate is $3$, and the correction is $1$. The formula gives $(4\mathbin{\&}3)\oplus1=1$, matching $2\oplus3\oplus0$.

[Download the C++ XOR implementation](/writing/files/weighted-range-xor.hpp).

### The condition behind the generalization

AND by a fixed mask is one example of an XOR-linear transformation: $T_t(x\oplus y)=T_t(x)\oplus T_t(y)$. Fixed logical shifts of unsigned words and permutations of bit positions work too. Shift counts must stay within the word width.

For $A[t]=T_t(\bigoplus_{j\le t}d[j])$, define $H_i(x)=\bigoplus_{t=1}^{i}T_t(x)$. The same event argument yields

$$
P_{\oplus}(i)=H_i\left(B_1.\operatorname{xor}(i)\right)\oplus B_2.\operatorname{xor}(i),
$$

where the correction tree stores $H_{j-1}(d[j])$. This is useful only when the prefix transformation can be computed and applied efficiently.

The distributive condition is essential: $3(1\oplus2)=9$, while $(3\cdot1)\oplus(3\cdot2)=5$. Replacing addition with XOR while retaining ordinary multiplication would break the argument.

### XOR updates with arithmetic-sum queries

That is a different problem: $[1,1]$ and $[0,0]$ have the same XOR but different sums. A lazy segment tree can instead track the set-bit count for each bit. Toggling a bit across $L$ elements changes its count from $c$ to $L-c$; the sum is reconstructed as $\sum_b 2^b\operatorname{count}_b$. This takes $O(W\log n)$ per operation for $W$ bits.

## The algebra underneath the construction

The common requirements are **distributivity and cancellation**. Integer and modular arithmetic provide them; fixed-width bit vectors with XOR as addition and AND as multiplication form another example, a Boolean ring.

Commutative rings are a sufficient setting. The transformation viewpoint goes further: values can live in an abelian group, with fixed additive transformations acting on the coefficients. I need to regroup contributions, preserve the aggregation through the transformation, and remove a prefix using an inverse.

That last requirement explains why directly substituting OR, AND aggregation, minimum, or maximum does not give the same arbitrary-range formula. Those operations do not have the inverse used here, although other data structures or restricted Fenwick variants may still apply.

## When I would reach for this pattern

My checklist is now:

1. Can I express the update as a small combination of fixed position-dependent functions?
2. Do the query-dependent coefficients change only at interval endpoints?
3. Can I obtain each fixed function’s prefix efficiently?
4. Does the aggregation support the distributivity and cancellation used in the proof?
5. Are the number sizes, indexing conventions, and initial array handled correctly?

If those conditions hold, the BITs are maintaining a few coefficient aggregates, not trying to recreate every updated element.

The construction does not automatically handle range assignment, multiplication of the existing array by a query value, an arbitrary changing basis, or every nonlinear update. A different representation may sometimes recover a useful structure, but that requires another derivation.

What I wanted from this exercise was a way to decide **what belongs in the trees**. For constants, the prefix weight is an index. For linear terms, it is triangular. For Fibonacci terms, it is a shifted Fibonacci prefix. For XOR-linear operations, it is a prefix mask or a prefix transformation.

The reusable step is to follow one difference event, sum its contribution from where it starts, and separate the part that depends on the query endpoint from the part that belongs to the event. That is the pattern I want to recognize the next time a range-update problem looks unfamiliar.

## References and related problems

- [CP-Algorithms: Fenwick tree range operations](https://cp-algorithms.com/data_structures/fenwick.html#range-operations) — the standard difference-array and two-tree starting point.
- [NIST DLMF, summation by parts](https://dlmf.nist.gov/2.10#E9) — the related discrete summation identity.
- [CSES: Polynomial Queries](https://cses.fi/problemset/task/1736/) — an arithmetic-progression update problem.
- [Codeforces 446C: DZY Loves Fibonacci Numbers](https://codeforces.com/problemset/problem/446/C) — a related shifted-Fibonacci range-update problem.
- [Codeforces 341D: Iahub and Xors](https://codeforces.com/problemset/problem/341/D) — rectangle XOR updates and XOR queries on a matrix.
