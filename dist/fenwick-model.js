export const initialValues=[2,1,3,4,2,5,1,6];
export function makeTree(values){const tree=Array(values.length+1).fill(0);for(let n=1;n<=values.length;n++)for(let i=n;i<=values.length;i+=i&-i)tree[i]+=values[n-1];return tree;}
export function queryPath(index){const path=[];for(let i=index;i>0;i-=i&-i)path.push(i);return path;}
export function updatePath(index,size){const path=[];for(let i=index;i<=size;i+=i&-i)path.push(i);return path;}
export function makeSteps(mode,index,left=1,size=8){if(!Number.isInteger(index)||index<1||index>size)throw Error('Index is outside the array.');if(mode==='update')return updatePath(index,size).map(index=>({index,side:'update'}));if(mode==='range'){if(!Number.isInteger(left)||left<1||left>index)throw Error('The left index must be between 1 and the right index.');return [...queryPath(index).map(index=>({index,side:'right'})),...queryPath(left-1).map(index=>({index,side:'left'}))];}return queryPath(index).map(index=>({index,side:'right'}));}
export const cppExample=`#include <vector>

class Fenwick {
    std::vector<long long> bit;
public:
    explicit Fenwick(int n) : bit(n + 1, 0) {}

    void add(int i, long long delta) {
        for (; i < (int)bit.size(); i += i & -i)
            bit[i] += delta;
    }

    long long prefix(int i) const {
        long long sum = 0;
        for (; i > 0; i -= i & -i)
            sum += bit[i];
        return sum;
    }

    long long range(int l, int r) const {
        return prefix(r) - prefix(l - 1);
    }
};`;
