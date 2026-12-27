"""Every character as an asset: walk and idle sheets (c_*), tool swings, and portraits (p_*)."""
from kit import *
import people as P

def person(name, page, rig='day'):
    def r(out): reset(rig, 24); return P.render_look(name, out)
    def p(out): reset(rig, 48); return P.render_portrait(name, out)
    add('c_' + name, page, None, rig, render=r, cost=48); add('p_' + name, page, None, rig, render=p, cost=2)
def tool(name, kind, page):
    def r(out): reset('day', 24); return P.render_tool(name, kind, out)
    add(f'c_{name}_{kind}', page, None, render=r, cost=24)

person('player', 'common'); person('foreman', 'common'); person('playerCasual', 'rooms', 'room'); person('busker', 'rooms', 'room'); person('irisOffice', 'rooms', 'room')
tool('player', 'pick', 'common'); tool('player', 'axe', 'common')
for n in ('villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'villager6', 'elder', 'child'): person(n, 'hartley')
import aliens
for n, pg, rg in [('robot', 'camps', 'space'), ('scientist', 'camps', 'space'), ('commander', 'mars', 'space'), ('prospector', 'belt', 'space'), ('diver', 'europa', 'space'), ('professor', 'titan', 'space'), ('keeper', 'sol', 'space'), ('envoy', 'ooli', 'red'), ('watcher', 'barnard', 'cold'), ('ember', 'sirius', 'bright'), ('overlord', 'core', 'violet')] + [(n, 'hub', 'violet') for n in ('nyx', 'carnelian', 'prasnian', 'hyacinite', 'kitrinos', 'moviton')] + [(f'ooliCitizen{i}', 'ooli', 'red') for i in range(6)] + [(f'barnardCitizen{i}', 'barnard', 'cold') for i in range(6)] + [(f'siriusCitizen{i}', 'sirius', 'bright') for i in range(6)]: person(n, pg, rg)
