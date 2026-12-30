import type { Config } from "@/algorithms";

// The same observations drive every variant. Each string is a complete editable program after the rows prefix.
export function implementations({ id, params: t, data }: Config) {
  const k = Math.min(data.length, t.k);
  const input =
    "rows = " + JSON.stringify(data.map((p) => [p.x, p.y, p.c])) + "\n";
  const header =
    "import numpy as np\nX = np.array(rows, dtype=float)\nA = X[:, :2]\ny = X[:, 2]\n";
  let scratch = "",
    numpy = "";
  switch (id) {
    case "polynomial":
    case "ridge":
    case "lasso": {
      const degree = id === "polynomial" ? t.degree : 1,
        scale = id === "polynomial" ? 4 : 1;
      const ridge = id === "ridge" ? t.lambda : 0,
        lasso = id === "lasso" ? t.lambda : 0;
      scratch = `# Build the columns once. Leave the intercept unpenalized.
degree, rate = ${degree}, ${t.rate}
features = [[(x / ${scale})**j for j in range(1,degree+1)] for x,_,_ in rows]
w, b = [0.0]*degree, 0.0
for step in range(100):
    errors = [b + sum(a*v for a,v in zip(row,w)) - obs[1]
              for row,obs in zip(features,rows)]
    for j in range(degree):
        g = 2*sum(e*r[j] for e,r in zip(errors,features))/len(rows)
        v = w[j] - rate*(g + 2*${ridge}*w[j])
        # Zero threshold leaves the gradient step unchanged.
        w[j] = (1 if v>=0 else -1)*max(0,abs(v)-rate*${lasso})
    b -= rate*2*sum(errors)/len(rows)
print("weights",w,"bias",b)`;
      numpy = `# Matrix columns are successive powers of the same input.
F = (X[:,0:1]/${scale}) ** np.arange(1,${degree + 1})
w, b, rate = np.zeros(F.shape[1]), 0., ${t.rate}
for step in range(100):
    err = F @ w + b - X[:,1]
    grad = 2*F.T @ err / len(F) + 2*${ridge}*w
    v = w - rate*grad
    w = np.sign(v)*np.maximum(0,abs(v)-rate*${lasso})
    b -= rate*2*err.mean()
print(w,b,"MSE",np.mean((F@w+b-X[:,1])**2))`;
      break;
    }
    case "logistic":
      scratch = `from math import exp
# Each input includes a constant one for the bias.
w = [0.,0.,0.]
for step in range(100):
    g = [0.,0.,0.]
    for x,y,c in rows:
        z = w[0]*x+w[1]*y+w[2]
        p = 1/(1+exp(-max(-500,min(z,500))))
        for j,v in enumerate([x,y,1]):
            g[j] += (p-c)*v/len(rows)
    w = [v-${t.rate}*d for v,d in zip(w,g)]
print("weights and bias", w)`;
      numpy = `F = np.column_stack([A, np.ones(len(A))])
w = np.zeros(3)
for step in range(100):
    p = 1/(1+np.exp(-np.clip(F@w,-500,500)))
    w -= ${t.rate}*(F.T @ (p-y))/len(y)
print("weights and bias", w)`;
      break;
    case "knn":
      scratch = `# Move this query and inspect how its nearest labels change.
query = (0,0)
def distance(r):
    return sum((a-b)**2 for a,b in zip(r,query))
nearest = sorted(rows,key=distance)[:${k}]
score = sum(row[2] for row in nearest)/len(nearest)
print(nearest,score,int(score>=${t.threshold}))`;
      numpy = `query = np.array([0,0])
d2 = ((A-query)**2).sum(axis=1)
idx = np.argsort(d2,kind="stable")[:${k}]
score = y[idx].mean()
print(X[idx],score,int(score>=${t.threshold}))`;
      break;
    case "pca":
      scratch = `from math import atan2,cos,sin
# Diagonalize a 2 by 2 covariance with a rotation.
n = len(rows)
mx,my = [sum(r[j] for r in rows)/n for j in (0,1)]
Z = [(x-mx,y-my) for x,y,_ in rows]
a = sum(x*x for x,y in Z)/n
b = sum(x*y for x,y in Z)/n
d = sum(y*y for x,y in Z)/n
angle = atan2(2*b,a-d)/2
print("axis",cos(angle),sin(angle))
print("scores",[x*cos(angle)+y*sin(angle) for x,y in Z])`;
      numpy = `Z = A - A.mean(axis=0)
values, vectors = np.linalg.eigh(Z.T@Z/len(Z))
# eigh returns eigenvalues in ascending order. Signs may differ.
u = vectors[:,-1]
print("axis",u,"scores",Z@u)`;
      break;
    case "kmeans":
      scratch = `# Use the first k rows for a reproducible starting partition.
centers = [r[:2] for r in rows[:${k}]]
def d2(p,q):
    return sum((a-b)**2 for a,b in zip(p,q))
for step in range(30):
    groups = [[] for _ in centers]
    for r in rows:
        j = min(range(len(centers)),key=lambda j:d2(r,centers[j]))
        groups[j].append(r)
    for j,group in enumerate(groups):
        if group:
            centers[j] = [sum(r[i] for r in group)/len(group) for i in (0,1)]
print(centers)`;
      numpy = `centers = A[:${k}].copy()
for step in range(30):
    # Row i, column j contains the cost of assigning i to j.
    costs = ((A[:,None,:]-centers)**2).sum(axis=2)
    labels = costs.argmin(axis=1)
    for j in range(len(centers)):
        if np.any(labels==j):
            centers[j] = A[labels==j].mean(axis=0)
print(centers)`;
      break;
    case "dbscan": {
      const expand = `# Only core points extend the queue.
labels = [-1]*len(rows)
group = 0
for i,near in enumerate(neighbors):
    if labels[i]>=0 or len(near)<${t.min}:
        continue
    queue = list(near)
    for j in queue:
        if labels[j]>=0:
            continue
        labels[j] = group
        if len(neighbors[j])>=${t.min}:
            queue.extend(neighbors[j])
    group += 1
print(labels)`;
      scratch =
        `from math import dist
neighbors = [[j for j,r in enumerate(rows) if dist(p[:2],r[:2])<=${t.eps}] for p in rows]
` + expand;
      numpy =
        `D = np.linalg.norm(A[:,None,:]-A,axis=2)
neighbors = [np.flatnonzero(d<=${t.eps}) for d in D]
` + expand;
      break;
    }
    case "bayes":
      scratch = `from math import log,exp
query = (0,0)
def score(c):
    group = [r for r in rows if r[2]==c]
    if not group: return -float("inf")
    s = log(len(group)/len(rows))
    for j,x in enumerate(query):
        m = sum(r[j] for r in group)/len(group)
        v = sum((r[j]-m)**2 for r in group)/len(group)+1e-8
        s -= 0.5*(log(v)+(x-m)**2/v)
    return s
# Subtract the largest score before exponentiating.
scores = [score(c) for c in (0,1)]
p = [exp(s-max(scores)) for s in scores]
print("P(1)",p[1]/sum(p))`;
      numpy = `query = np.array([0,0])
scores = np.full(2,-np.inf)
for c in (0,1):
    group = A[y==c]
    if len(group):
        v = group.var(axis=0)+1e-8
        scores[c] = np.log(len(group)/len(y))-0.5*np.sum(
            np.log(v)+(query-group.mean(axis=0))**2/v)
p = np.exp(scores-scores.max())
print("P(1)",p[1]/p.sum())`;
      break;
    case "tree": {
      const footer = `def predict(node,point):
    while isinstance(node,tuple):
        axis,cut,left,right = node
        node = left if point[axis]<=cut else right
    return node
root = grow(DATA,${t.depth})
print("P(1) at origin",predict(root,[0,0]))`;
      scratch =
        `def impurity(group):
    p = sum(r[2] for r in group)/len(group)
    return len(group)*2*p*(1-p)
def grow(group,depth):
    p = sum(r[2] for r in group)/len(group)
    if depth==0 or p in (0,1): return p
    best,split = float("inf"),None
    for j in (0,1):
        values = sorted(set(r[j] for r in group))
        for a,b in zip(values,values[1:]):
            cut = (a+b)/2
            L = [r for r in group if r[j]<=cut]
            R = [r for r in group if r[j]>cut]
            loss = impurity(L)+impurity(R)
            if loss<best:
                best,split = loss,(j,cut,L,R)
    if split is None: return p
    j,cut,L,R = split
    return j,cut,grow(L,depth-1),grow(R,depth-1)
` + footer.replace("DATA", "rows");
      numpy =
        `def grow(group,depth):
    p = group[:,2].mean()
    if depth==0 or p in (0,1): return p
    best,split = np.inf,None
    for j in (0,1):
        values = np.unique(group[:,j])
        for cut in (values[1:]+values[:-1])/2:
            mask = group[:,j]<=cut
            L,R = group[mask],group[~mask]
            # Binary label variance is half the Gini impurity.
            cost = sum(len(g)*g[:,2].var() for g in (L,R))
            if cost<best:
                best,split = cost,(j,cut,L,R)
    if split is None: return p
    j,cut,L,R = split
    return j,cut,grow(L,depth-1),grow(R,depth-1)
` + footer.replace("DATA", "X");
      break;
    }
  }
  return { "From scratch": input + scratch, NumPy: input + header + numpy };
}
