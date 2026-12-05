#include <bits/stdc++.h>
using namespace std;
#define f(i , a , b ) for(int i=a; i<b; i++)
#define pb push_back
#define all(x) x.begin(),x.end()
#define line cout<<endl;
#define int long long
typedef vector<int> vi;
template<typename T>
void vecip(vector<T>& v) {
    for (auto &x : v) cin >> x;
}
#define gcd __gcd
#define no cout<<'N'<<'O'<<endl;
#define yes cout<<'Y'<<'E'<<'S'<<endl;
#define lcm(a,b) (a/gcd(a,b))*b
template<typename T>
void vecop(const vector<T>& v) {
    for (auto &x : v) cout << x << ' ';
    cout << endl;
}
#define max_vec(v) (*max_element(all(v)))
#define min_vec(v) (*min_element(all(v)))
#define pii pair<int,int> 
#define ff first 
#define ss second 
#define vp vector<pair<int,int>> 
#define vb vector<bool>
#define vvi vector<vi>
#define rf(i,a,b) for(int i=a; i>=b;i--)
const int MOD = 998244353;
const int MOD2 = 676767677;
void precalc(){}
void solve()
{
    int n;
    cin>>n;
    string s;
    cin>>s;
    int idx=1;
    for(int i=0;i<n;++i){
        if(s[i+1]!=s[i]){idx=i;break;}
       
    }
    cout<<++idx<<endl;
}
 
int32_t main()
{
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cout.tie(nullptr);
    precalc();
    int t=1;
    cin >> t;
    while(t--)
    {
        solve();
    }
    return 0;
}